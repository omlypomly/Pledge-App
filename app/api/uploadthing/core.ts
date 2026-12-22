import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { requireReadyUser } from "@/lib/auth";
import { UserError } from "@/lib/errors";
import { requireUsage } from "@/lib/usage-limits";

const f = createUploadthing();

async function handleAuth() {
  try {
    const user = await requireReadyUser();
    await requireUsage(user.id, "upload");
    return { userId: user.id };
  } catch (error) {
    // UploadThing only passes the message on to the browser for its own error type.
    if (error instanceof UserError) throw new UploadThingError({ code: "FORBIDDEN", message: error.message });
    throw error;
  }
}

export const uploadRouter = {
  milestoneProof: f({
    image: { maxFileSize: "16MB", maxFileCount: 5 },
    video: { maxFileSize: "64MB", maxFileCount: 2 },
    pdf: { maxFileSize: "8MB", maxFileCount: 3 },
  })
    .middleware(handleAuth)
    .onUploadComplete(async ({ file }) => {
      return { url: file.ufsUrl };
    }),

  challengeCover: f({ image: { maxFileSize: "4MB", maxFileCount: 1 } })
    .middleware(handleAuth)
    .onUploadComplete(async ({ file }) => {
      return { url: file.ufsUrl };
    }),

  profileAvatar: f({ image: { maxFileSize: "2MB", maxFileCount: 1 } })
    .middleware(handleAuth)
    .onUploadComplete(async ({ file }) => {
      return { url: file.ufsUrl };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof uploadRouter;
