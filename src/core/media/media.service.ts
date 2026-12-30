import crypto from "crypto";
import fs from "fs/promises";
import path from "path";

import { mediaQueue } from "@/core/queues/media.queue";
import { logger } from "@/lib/logger";
import prisma from "@/lib/prisma";
import { config } from "@/utils/config";

import type { MediaCollection, UploadedFile } from "./media.types";

export class MediaService {
  async addMedia(
    modelType: string,
    modelId: string,
    file: UploadedFile,
    collectionName: MediaCollection = "default",
    replace: boolean = false,
  ) {
    if (replace) {
      const existingMedia = await prisma.media.findMany({
        where: { modelType, modelId, collectionName },
      });
      for (const media of existingMedia) {
        await this.deleteMedia(media.id);
      }
    }

    const disk = config("storage.default");
    const id = crypto.randomUUID();
    const fileName = `${id}-${file.originalname}`;
    const relativePath = path.join(modelType, collectionName, fileName);

    // Store file (Local storage implementation for now)
    if (disk === "local") {
      const root = config("storage.disks.local.root");
      const fullPath = path.join(process.cwd(), root, relativePath);
      await fs.mkdir(path.dirname(fullPath), { recursive: true });
      await fs.writeFile(fullPath, file.buffer);
    } else {
      // TODO: S3 implementation if needed
      throw new Error(`Disk ${disk} not implemented yet`);
    }

    const media = await prisma.media.create({
      data: {
        modelType,
        modelId,
        collectionName,
        name: path.parse(file.originalname).name,
        fileName,
        mimeType: file.mimetype,
        disk,
        size: file.size,
      },
    });

    // Dispatch conversion job
    try {
      await mediaQueue.add("process", { mediaId: media.id });
    } catch (error) {
      logger.error(
        { error, mediaId: media.id },
        "[MEDIA] Failed to queue conversion",
      );
    }

    return media;
  }

  async getMedia(modelType: string, modelId: string, collectionName?: string) {
    return prisma.media.findMany({
      where: {
        modelType,
        modelId,
        deletedAt: null,
        ...(collectionName ? { collectionName } : {}),
      },
      orderBy: {
        orderColumn: "asc",
      },
    });
  }

  private async removeFilesFromDisk(media: {
    disk: string;
    modelType: string;
    collectionName: string;
    fileName: string;
    generatedConversions: unknown;
  }) {
    if (media.disk !== "local") return;

    const root = config("storage.disks.local.root");
    const relativePath = path.join(
      media.modelType,
      media.collectionName,
      media.fileName,
    );
    const fullPath = path.join(process.cwd(), root, relativePath);
    try {
      await fs.unlink(fullPath);
    } catch (error) {
      logger.error({ error, fullPath }, "[MEDIA] Failed to delete file");
    }

    const conversions =
      (media.generatedConversions as Record<string, { fileName?: string }>) ||
      {};
    for (const conversion of Object.values(conversions)) {
      if (conversion.fileName) {
        const conversionPath = path.join(
          process.cwd(),
          root,
          media.modelType,
          media.collectionName,
          "conversions",
          conversion.fileName,
        );
        try {
          await fs.unlink(conversionPath);
        } catch {
          // Ignore if conversion doesn't exist
        }
      }
    }
  }

  async deleteMedia(
    mediaId: string,
    scope?: { modelType: string; modelId: string },
  ): Promise<boolean> {
    const media = await prisma.media.findFirst({
      where: {
        id: mediaId,
        ...(scope ? { modelType: scope.modelType, modelId: scope.modelId } : {}),
      },
      include: {
        versions: true,
      },
    });
    if (!media) return false;

    for (const version of media.versions) {
      await this.removeFilesFromDisk(version);
    }
    await this.removeFilesFromDisk(media);

    await prisma.media.delete({ where: { id: media.id } });
    return true;
  }

  async deleteMediaMany(
    mediaIds: string[],
    scope?: { modelType: string; modelId: string },
  ): Promise<{ deletedCount: number; deletedIds: string[] }> {
    const uniqueIds = Array.from(new Set(mediaIds));
    if (uniqueIds.length === 0) {
      return { deletedCount: 0, deletedIds: [] };
    }

    const mediaRecords = await prisma.media.findMany({
      where: {
        id: { in: uniqueIds },
        ...(scope ? { modelType: scope.modelType, modelId: scope.modelId } : {}),
      },
      include: {
        versions: true,
      },
    });

    if (mediaRecords.length === 0) {
      return { deletedCount: 0, deletedIds: [] };
    }

    for (const media of mediaRecords) {
      for (const version of media.versions) {
        await this.removeFilesFromDisk(version);
      }
      await this.removeFilesFromDisk(media);
    }

    const foundIds = mediaRecords.map((m) => m.id);
    await prisma.media.deleteMany({
      where: {
        id: { in: foundIds },
        ...(scope ? { modelType: scope.modelType, modelId: scope.modelId } : {}),
      },
    });

    return {
      deletedCount: foundIds.length,
      deletedIds: foundIds,
    };
  }

  async getUrl(mediaId: string): Promise<string | null> {
    const media = await prisma.media.findUnique({ where: { id: mediaId } });
    if (!media) return null;

    return this.generateUrl(media);
  }

  generateUrl(media: {
    disk: string;
    modelType: string;
    collectionName: string;
    fileName: string;
  }): string | null {
    if (media.disk === "local") {
      const baseUrl = config("storage.disks.local.publicUrl");
      return `${baseUrl}/${media.modelType}/${media.collectionName}/${media.fileName}`;
    }

    return null;
  }
}

export const mediaService = new MediaService();
