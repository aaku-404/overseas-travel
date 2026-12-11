import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import sharp from "sharp";
import type { Tour } from "@/data/tours";

const toursPath = "src/data/tours.json";

type GitHubContentResponse = {
  content: string;
  sha: string;
};

function parseTourContent(content: string): Tour[] {
  const tours: unknown = JSON.parse(content);
  if (
    !Array.isArray(tours) ||
    !tours.every(
      (tour): tour is Tour =>
        Boolean(tour) &&
        typeof tour.slug === "string" &&
        typeof tour.title === "string" &&
        typeof tour.destination === "string" &&
        typeof tour.duration === "string" &&
        typeof tour.category === "string" &&
        typeof tour.priceLabel === "string" &&
        (tour.priceAmount === undefined ||
          (typeof tour.priceAmount === "number" &&
            Number.isFinite(tour.priceAmount) &&
            tour.priceAmount >= 0)) &&
        typeof tour.image === "string" &&
        typeof tour.description === "string" &&
        typeof tour.featured === "boolean" &&
        typeof tour.published === "boolean",
    )
  ) {
    throw new Error(`${toursPath} contains invalid tour data.`);
  }

  return tours;
}

function getLocalRepositoryPath(path: string) {
  if (path === toursPath) {
    return join(process.cwd(), "src", "data", "tours.json");
  }

  const image = /^public\/images\/tours\/(tour-[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\.webp)$/i.exec(
    path,
  );
  if (image) {
    return join(process.cwd(), "public", "images", "tours", image[1]);
  }

  throw new Error("Local content changes are limited to tour data and generated thumbnails.");
}

async function saveLocalChanges(files: RepositoryChange[], deletedPaths: string[]) {
  const orderedFiles = [
    ...files.filter((file) => file.path !== toursPath),
    ...files.filter((file) => file.path === toursPath),
  ];

  for (const file of orderedFiles) {
    const destination = getLocalRepositoryPath(file.path);
    await mkdir(dirname(destination), { recursive: true });
    const contents = Buffer.from(
      file.content,
      file.encoding === "base64" ? "base64" : "utf8",
    );
    await writeFile(destination, contents);
  }

  for (const path of deletedPaths) {
    await rm(getLocalRepositoryPath(path), { force: true });
  }
}

function getRepositorySettings() {
  const token = process.env.GITHUB_TOKEN;
  const repository = process.env.GITHUB_REPOSITORY;
  const branch = process.env.GITHUB_BRANCH;

  if (!token || !repository || !branch) {
    throw new Error(
      "Set GITHUB_TOKEN, GITHUB_REPOSITORY, and GITHUB_BRANCH before using repository-backed admin tools.",
    );
  }

  const [owner, name, ...extra] = repository.split("/");
  if (!owner || !name || extra.length > 0) {
    throw new Error("GITHUB_REPOSITORY must use the owner/repository format.");
  }

  return { token, owner, name, branch };
}

function getHeaders(token: string): HeadersInit {
  return {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token}`,
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

function getContentUrl(owner: string, name: string, path: string) {
  return `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}/contents/${path
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
}

async function readRepositoryFile(path: string) {
  const { token, owner, name, branch } = getRepositorySettings();
  const response = await fetch(
    `${getContentUrl(owner, name, path)}?ref=${encodeURIComponent(branch)}`,
    { headers: getHeaders(token), cache: "no-store" },
  );

  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`GitHub could not read ${path} (HTTP ${response.status}).`);
  }

  const file = (await response.json()) as GitHubContentResponse;
  return {
    sha: file.sha,
    content: Buffer.from(file.content, "base64").toString("utf8"),
  };
}

export async function getRepositoryTours(): Promise<Tour[]> {
  if (process.env.NODE_ENV !== "production") {
    const content = await readFile(
      getLocalRepositoryPath(toursPath),
      "utf8",
    );
    return parseTourContent(content);
  }

  const file = await readRepositoryFile(toursPath);
  if (!file) {
    throw new Error(`${toursPath} was not found in the configured GitHub branch.`);
  }

  return parseTourContent(file.content);
}

export type RepositoryChange = {
  path: string;
  content: string;
  encoding: "utf-8" | "base64";
};

function getGitUrl(owner: string, name: string, path: string) {
  return `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}/git/${path}`;
}

async function postBlob(
  owner: string,
  name: string,
  token: string,
  file: RepositoryChange,
) {
  const response = await fetch(getGitUrl(owner, name, "blobs"), {
    method: "POST",
    headers: {
      ...getHeaders(token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ content: file.content, encoding: file.encoding }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`GitHub could not prepare ${file.path} (HTTP ${response.status}).`);
  }

  const blob = (await response.json()) as { sha: string };
  return { path: file.path, mode: "100644", type: "blob", sha: blob.sha };
}

export async function saveRepositoryChanges(
  files: RepositoryChange[],
  deletedPaths: string[],
  message: string,
) {
  if (process.env.NODE_ENV !== "production") {
    await saveLocalChanges(files, deletedPaths);
    return;
  }

  const { token, owner, name, branch } = getRepositorySettings();
  const encodedBranch = branch
    .split("/")
    .map(encodeURIComponent)
    .join("/");
  const refResponse = await fetch(
    getGitUrl(owner, name, `ref/heads/${encodedBranch}`),
    { headers: getHeaders(token), cache: "no-store" },
  );
  if (!refResponse.ok) {
    throw new Error(`GitHub could not read branch ${branch} (HTTP ${refResponse.status}).`);
  }
  const ref = (await refResponse.json()) as { object: { sha: string } };
  const parentSha = ref.object.sha;

  const commitResponse = await fetch(
    getGitUrl(owner, name, `commits/${parentSha}`),
    { headers: getHeaders(token), cache: "no-store" },
  );
  if (!commitResponse.ok) {
    throw new Error(`GitHub could not read the latest commit (HTTP ${commitResponse.status}).`);
  }
  const parentCommit = (await commitResponse.json()) as { tree: { sha: string } };
  const blobs = await Promise.all(
    files.map((file) => postBlob(owner, name, token, file)),
  );
  const treeResponse = await fetch(getGitUrl(owner, name, "trees"), {
    method: "POST",
    headers: {
      ...getHeaders(token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      base_tree: parentCommit.tree.sha,
      tree: [
        ...blobs,
        ...deletedPaths.map((path) => ({
          path,
          mode: "100644",
          type: "blob",
          sha: null,
        })),
      ],
    }),
    cache: "no-store",
  });

  if (!treeResponse.ok) {
    throw new Error(`GitHub could not build the content update (HTTP ${treeResponse.status}).`);
  }
  const tree = (await treeResponse.json()) as { sha: string };

  const newCommitResponse = await fetch(getGitUrl(owner, name, "commits"), {
    method: "POST",
    headers: {
      ...getHeaders(token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message,
      tree: tree.sha,
      parents: [parentSha],
    }),
    cache: "no-store",
  });
  if (!newCommitResponse.ok) {
    throw new Error(`GitHub could not create the content commit (HTTP ${newCommitResponse.status}).`);
  }
  const newCommit = (await newCommitResponse.json()) as { sha: string };

  const updateRefResponse = await fetch(
    getGitUrl(owner, name, `refs/heads/${encodedBranch}`),
    {
      method: "PATCH",
      headers: {
        ...getHeaders(token),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ sha: newCommit.sha, force: false }),
      cache: "no-store",
    },
  );
  if (!updateRefResponse.ok) {
    throw new Error(
      `GitHub could not publish the content commit to ${branch} (HTTP ${updateRefResponse.status}).`,
    );
  }
}

export async function prepareTourImage(file: File) {
  const extensions: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };
  const extension = extensions[file.type];

  if (!extension || file.size === 0 || file.size > 4 * 1024 * 1024) {
    throw new Error("Choose a JPG, PNG, or WebP image up to 4 MB.");
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const isJpeg =
    extension === "jpg" &&
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff;
  const isPng =
    extension === "png" &&
    bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"));
  const isWebp =
    extension === "webp" &&
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP";

  if (!isJpeg && !isPng && !isWebp) {
    throw new Error("The selected file contents do not match a supported image format.");
  }

  const compressed = await sharp(bytes, {
    failOn: "error",
    limitInputPixels: 40_000_000,
  })
    .rotate()
    .resize(1200, 900, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 78, effort: 5 })
    .toBuffer();
  if (compressed.length > 2 * 1024 * 1024) {
    throw new Error("The compressed thumbnail is still too large. Choose a smaller image.");
  }

  const path = `public/images/tours/tour-${randomUUID()}.webp`;
  return {
    path,
    publicPath: `/${path.replace(/^public\//, "")}`,
    content: compressed.toString("base64"),
  };
}
