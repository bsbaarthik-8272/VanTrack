import ReactNativeBlobUtil from 'react-native-blob-util';

import { reportFileService } from '../reportFileService';

jest.mock('react-native-blob-util', () => ({
  fs: {
    dirs: {
      CacheDir: '/mock/cache',
    },
    writeFile: jest.fn(),
  },
  MediaCollection: {
    copyToMediaStore: jest.fn(),
  },
}));

describe('reportFileService', () => {
  const mockedWriteFile = ReactNativeBlobUtil.fs.writeFile as jest.Mock;

  const mockedCopyToMediaStore = ReactNativeBlobUtil.MediaCollection.copyToMediaStore as jest.Mock;

  const savedUri = 'content://downloads/VanTrack/report';

  beforeEach(() => {
    jest.clearAllMocks();

    mockedWriteFile.mockResolvedValue(undefined);
    mockedCopyToMediaStore.mockResolvedValue(savedUri);
  });

  it('writes CSV data to cache and copies it to Downloads', async () => {
    const data = new Uint8Array([72, 101, 108, 108, 111]).buffer;

    const result = await reportFileService.write({
      data,
      fileName: 'transactions.csv',
      mimeType: 'text/csv',
    });

    expect(mockedWriteFile).toHaveBeenCalledWith(
      '/mock/cache/transactions.csv',
      'SGVsbG8=',
      'base64',
    );

    expect(mockedCopyToMediaStore).toHaveBeenCalledWith(
      {
        name: 'transactions.csv',
        parentFolder: 'VanTrack',
        mimeType: 'text/csv',
      },
      'Download',
      '/mock/cache/transactions.csv',
    );

    expect(result).toEqual({
      path: savedUri,
      fileName: 'transactions.csv',
      mimeType: 'text/csv',
    });
  });

  it('supports PDF files', async () => {
    const data = new Uint8Array([37, 80, 68, 70]).buffer;

    const result = await reportFileService.write({
      data,
      fileName: 'transactions.pdf',
      mimeType: 'application/pdf',
    });

    expect(mockedWriteFile).toHaveBeenCalledWith(
      '/mock/cache/transactions.pdf',
      'JVBERg==',
      'base64',
    );

    expect(mockedCopyToMediaStore).toHaveBeenCalledWith(
      {
        name: 'transactions.pdf',
        parentFolder: 'VanTrack',
        mimeType: 'application/pdf',
      },
      'Download',
      '/mock/cache/transactions.pdf',
    );

    expect(result).toEqual({
      path: savedUri,
      fileName: 'transactions.pdf',
      mimeType: 'application/pdf',
    });
  });

  it('rejects empty binary data', async () => {
    await expect(
      reportFileService.write({
        data: new ArrayBuffer(0),
        fileName: 'transactions.csv',
        mimeType: 'text/csv',
      }),
    ).rejects.toThrow('Cannot write an empty report file');

    expect(mockedWriteFile).not.toHaveBeenCalled();
    expect(mockedCopyToMediaStore).not.toHaveBeenCalled();
  });

  it('rejects an empty file name', async () => {
    await expect(
      reportFileService.write({
        data: new Uint8Array([1, 2, 3]).buffer,
        fileName: '',
        mimeType: 'text/csv',
      }),
    ).rejects.toThrow('Report file name is required');

    expect(mockedWriteFile).not.toHaveBeenCalled();
    expect(mockedCopyToMediaStore).not.toHaveBeenCalled();
  });

  it('rejects whitespace-only file names', async () => {
    await expect(
      reportFileService.write({
        data: new Uint8Array([1]).buffer,
        fileName: '   ',
        mimeType: 'text/csv',
      }),
    ).rejects.toThrow('Report file name is required');
  });

  it('rejects an empty MIME type', async () => {
    await expect(
      reportFileService.write({
        data: new Uint8Array([1, 2, 3]).buffer,
        fileName: 'transactions.csv',
        mimeType: '',
      }),
    ).rejects.toThrow('Report MIME type is required');

    expect(mockedWriteFile).not.toHaveBeenCalled();
    expect(mockedCopyToMediaStore).not.toHaveBeenCalled();
  });

  it('rejects whitespace-only MIME types', async () => {
    await expect(
      reportFileService.write({
        data: new Uint8Array([1]).buffer,
        fileName: 'transactions.csv',
        mimeType: '   ',
      }),
    ).rejects.toThrow('Report MIME type is required');
  });

  it('encodes a single byte to Base64 correctly', async () => {
    await reportFileService.write({
      data: new Uint8Array([72]).buffer,
      fileName: 'single-byte.csv',
      mimeType: 'text/csv',
    });

    expect(mockedWriteFile).toHaveBeenCalledWith('/mock/cache/single-byte.csv', 'SA==', 'base64');
  });

  it('encodes two bytes to Base64 correctly', async () => {
    await reportFileService.write({
      data: new Uint8Array([72, 101]).buffer,
      fileName: 'two-bytes.csv',
      mimeType: 'text/csv',
    });

    expect(mockedWriteFile).toHaveBeenCalledWith('/mock/cache/two-bytes.csv', 'SGU=', 'base64');
  });

  it('encodes three bytes to Base64 correctly', async () => {
    await reportFileService.write({
      data: new Uint8Array([72, 101, 108]).buffer,
      fileName: 'three-bytes.csv',
      mimeType: 'text/csv',
    });

    expect(mockedWriteFile).toHaveBeenCalledWith('/mock/cache/three-bytes.csv', 'SGVs', 'base64');
  });

  it('encodes bytes containing zero and high values correctly', async () => {
    await reportFileService.write({
      data: new Uint8Array([0, 255, 128]).buffer,
      fileName: 'binary-data.pdf',
      mimeType: 'application/pdf',
    });

    expect(mockedWriteFile).toHaveBeenCalledWith('/mock/cache/binary-data.pdf', 'AP+A', 'base64');
  });

  it('preserves Base64 padding for data lengths not divisible by three', async () => {
    await reportFileService.write({
      data: new Uint8Array([77, 97, 110, 33]).buffer,
      fileName: 'padded-data.csv',
      mimeType: 'text/csv',
    });

    expect(mockedWriteFile).toHaveBeenCalledWith(
      '/mock/cache/padded-data.csv',
      'TWFuIQ==',
      'base64',
    );
  });

  it('rejects when writing the temporary file fails', async () => {
    const error = new Error('Filesystem write failed');

    mockedWriteFile.mockRejectedValue(error);

    await expect(
      reportFileService.write({
        data: new Uint8Array([1, 2, 3]).buffer,
        fileName: 'transactions.csv',
        mimeType: 'text/csv',
      }),
    ).rejects.toBe(error);

    expect(mockedCopyToMediaStore).not.toHaveBeenCalled();
  });

  it('rejects when copying the report to Downloads fails', async () => {
    mockedCopyToMediaStore.mockRejectedValue(new Error('MediaStore write failed'));

    await expect(
      reportFileService.write({
        data: new Uint8Array([1, 2, 3]).buffer,
        fileName: 'transactions.csv',
        mimeType: 'text/csv',
      }),
    ).rejects.toThrow('Could not save transactions.csv to Downloads: MediaStore write failed');
  });

  it('rejects if Android returns an empty saved URI', async () => {
    mockedCopyToMediaStore.mockResolvedValue('');

    await expect(
      reportFileService.write({
        data: new Uint8Array([1, 2, 3]).buffer,
        fileName: 'transactions.csv',
        mimeType: 'text/csv',
      }),
    ).rejects.toThrow(
      'Could not save transactions.csv to Downloads: Android did not return a saved report URI',
    );
  });
});
