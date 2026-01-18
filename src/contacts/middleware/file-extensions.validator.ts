import { Injectable } from '@nestjs/common';
import { extname } from 'path';
import { BadRequestException } from '@nestjs/common';

@Injectable()
export class FileExtensionValidator {
  validateFileExtension(file: Express.Multer.File, allowedExtensions: string[]) {
    const fileExtension = extname(file.originalname);
    if (!allowedExtensions.includes(fileExtension)) {
      throw new BadRequestException(`File extension ${fileExtension} is not allowed.`);
    }
  }
}