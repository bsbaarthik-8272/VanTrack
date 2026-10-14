import ReactNativeBlobUtil from 'react-native-blob-util';

export interface WriteReportFileInput {
  data: ArrayBuffer;
  fileName: string;
  mimeType: string;
}

export interface ReportFile {
  path: string;
  fileName: string;
  mimeType: string;
}

const BASE64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

const arrayBufferToBase64 = (data: ArrayBuffer): string => {
  const bytes = new Uint8Array(data);
  let result = '';

  for (let index = 0; index < bytes.length; index += 3) {
    const byte1 = bytes[index];
    const byte2 = index + 1 < bytes.length ? bytes[index + 1] : 0;
    const byte3 = index + 2 < bytes.length ? bytes[index + 2] : 0;

    const hasByte2 = index + 1 < bytes.length;
    const hasByte3 = index + 2 < bytes.length;

    result += BASE64_CHARS[byte1 >> 2];
    result += BASE64_CHARS[((byte1 & 0x03) << 4) | (byte2 >> 4)];
    result += hasByte2 ? BASE64_CHARS[((byte2 & 0x0f) << 2) | (byte3 >> 6)] : '=';
    result += hasByte3 ? BASE64_CHARS[byte3 & 0x3f] : '=';
  }

  return result;
};

const writeReportFile = async (input: WriteReportFileInput): Promise<ReportFile> => {
  if (input.data.byteLength === 0) {
    throw new Error('Cannot write an empty report file');
  }

  if (!input.fileName.trim()) {
    throw new Error('Report file name is required');
  }

  if (!input.mimeType.trim()) {
    throw new Error('Report MIME type is required');
  }

  const cacheDirectory = ReactNativeBlobUtil.fs.dirs.CacheDir;
  const temporaryPath = `${cacheDirectory}/${input.fileName}`;

  const base64Data = arrayBufferToBase64(input.data);

  await ReactNativeBlobUtil.fs.writeFile(temporaryPath, base64Data, 'base64');

  try {
    const savedUri = await ReactNativeBlobUtil.MediaCollection.copyToMediaStore(
      {
        name: input.fileName,
        parentFolder: 'VanTrack',
        mimeType: input.mimeType,
      },
      'Download',
      temporaryPath,
    );

    if (!savedUri) {
      throw new Error('Android did not return a saved report URI');
    }

    return {
      path: savedUri,
      fileName: input.fileName,
      mimeType: input.mimeType,
    };
  } catch (error) {
    throw new Error(
      `Could not save ${input.fileName} to Downloads: ${
        error instanceof Error ? error.message : String(error)
      }`,
    );
  } finally {
    try {
      await ReactNativeBlobUtil.fs.unlink(temporaryPath);
    } catch {
      // Cleanup is best-effort; don't fail an export that was already saved.
    }
  }
};

export const reportFileService = {
  write: writeReportFile,
};
