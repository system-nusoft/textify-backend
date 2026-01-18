export class DeletionResponseDto {
  id: number
  message: string

  constructor(id: number, message = 'Deletion Successful') {
    this.id = id
    this.message = message
  }
}
