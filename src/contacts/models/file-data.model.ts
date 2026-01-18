export class FileData {
  originalname: string;
  encoding: string;
  mimetype: string;
  buffer: Buffer;

  constructor(originalname: string, buffer: Buffer, encoding: string = null, mimetype: string = null) {
    this.originalname = originalname;
    this.encoding = encoding;
    this.mimetype = mimetype;
    this.buffer = buffer;
  }
}