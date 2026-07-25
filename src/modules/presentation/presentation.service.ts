import { BadGatewayException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Presentation } from "src/entities/presentation.entity";
import { Repository } from "typeorm";
import { CreatePresentationDto } from "./dto/create-presentation.dto";
import { User } from "src/entities/user.entity";
import { UpdatePresentationDto } from "./dto/update-presentation.dto";
import { CloudinaryService } from "src/cloudinary/cloudinary.service";


@Injectable()
export class PresentationService {
    constructor(
        @InjectRepository(Presentation) private presentationRepo: Repository<Presentation>,
        private readonly cloudinaryService: CloudinaryService
    ) {}

    async findAll(ownerId: number){
        return this.presentationRepo.find({
            where: {
                owner: { id: ownerId } as User
            }
        })
    }

    async create(createPresentationDto: CreatePresentationDto, ownerId: number, file?: Express.Multer.File){
        if (file){
            try {
                const res = await this.cloudinaryService.uploadFile(file);
                createPresentationDto.thumbnailUrl = res.secure_url;
            } catch (error){
                throw new BadGatewayException('Thumbnail upload failed');
            }
        }
        
        const presentation = this.presentationRepo.create({
            ...createPresentationDto,owner: { id: ownerId } as User
        })

        return await this.presentationRepo.save(presentation);
    }

    async findOne(id: number){
        const presentation = await this.presentationRepo.findOne({
            where: { id }
        })

        if (!presentation){
            throw new NotFoundException("Presentation is not found")
        }

        return presentation;
    }

    async update(updatePresentationDto: UpdatePresentationDto, id: number){
        const presentation = await this.findOne(id);

        Object.assign(presentation, updatePresentationDto);

        return await this.presentationRepo.save(presentation);
    }

    async delete(id: number){
        const presentation = await this.presentationRepo.softDelete(id);

        if (presentation.affected === 0){
            throw new NotFoundException("Presentation is not found")
        }
    }
}