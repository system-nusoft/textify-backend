export class AttachmentDto {
  attachment: AttachmentObjectDto[]
}

export class AttachmentObjectDto {
  filename: string
  content: any
  contentType: string

  constructor(filename: string, content: any, contentType: string = 'text/csv') {
    this.filename = filename
    this.content = content
    this.contentType = contentType
  }
}
