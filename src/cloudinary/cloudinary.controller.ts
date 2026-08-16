import { BadRequestException, Controller, FileTypeValidator, ParseFilePipe, Post, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { CloudinaryService } from "./cloudinary.service";
import { JwtAuthGuard } from "src/auth/guards/jwt-auth/jwt-auth.guard";

@Controller("uploads")
@UseGuards(JwtAuthGuard)
export class CloudinaryController {

    constructor(private readonly cloudinaryService: CloudinaryService) {}

    @Post("images")
    @UseInterceptors(FileInterceptor("image", {
        limits: {
            fileSize: 2 * 1024 * 1024,
        },
    }),)
    async uploadImage(@UploadedFile(new ParseFilePipe({ 
        validators: [new FileTypeValidator({fileType: /(jpg|jpeg|png|webp)$/,}),] })) file: Express.Multer.File) {
        
            if (!file) {
            throw new BadRequestException("Image is required.");
        }

        const result = await this.cloudinaryService.uploadFile(file);

        return {url: result.secure_url};
    }
}