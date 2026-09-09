import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post, Put, Req, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { PresentationService } from "./presentation.service";
import { CreatePresentationDto } from "./dto/create-presentation.dto";
import { JwtAuthGuard } from "src/auth/guards/jwt-auth/jwt-auth.guard";
import { GetUser } from "src/auth/decorators/get-user.decorator";
import { UpdatePresentationDto } from "./dto/update-presentation.dto";
import { FileInterceptor } from "@nestjs/platform-express";
import { UpdatePresentationItemsDto } from "./dto/update-presentation-item.dto";
import { OwnershipGuard } from "src/auth/guards/owner/ownership.guard";
import { RequireOwnership } from "src/auth/decorators/ownership.decorator";



@Controller('presentations')
@UseGuards(JwtAuthGuard, OwnershipGuard)
export class PresentationController {

    constructor(private presentationService: PresentationService) {}  

    @RequireOwnership('Presentation')
    @Get(":id/host")
    getPresentationForHost(@Param("id", ParseIntPipe) id: number){
        return this.presentationService.getPresentationDetail(id);
    }

    @Get(":id/participant")
    getPresentationForParticipant(@Param("id", ParseIntPipe) id: number){
        return this.presentationService.getPresentationDetail(id);
    }

    @Get()
    getPresentations(@GetUser("id") ownerId: number) {
        return this.presentationService.findAll(ownerId);
    }

    @Get(":id")
    getPresentationDetail(@Param("id", ParseIntPipe) id: number, @GetUser("id") ownerId: number){
        return this.presentationService.findOne(id, ownerId)
    }

    @Post()
    createPresentation(@Body() createPresentationDto: CreatePresentationDto, @GetUser("id") id: number) {
        return this.presentationService.create(createPresentationDto, id);
    }

    @Put(":id/items")
    updatePresentationItems(@GetUser("id") ownerId: number, @Param("id", ParseIntPipe) id: number,  @Body() updatePresentationItemsDto: UpdatePresentationItemsDto) {
        return this.presentationService.updatePresentationItems(ownerId, id, updatePresentationItemsDto);
    }

    @Patch(":id")
    updatePresentation(@Param("id", ParseIntPipe) id: number, @GetUser("id") ownerId: number, @Body() updatePresentationDto: UpdatePresentationDto) {
        return this.presentationService.update(updatePresentationDto, id, ownerId);
    }
    
    @HttpCode(HttpStatus.NO_CONTENT)
    @Delete(':id')
    deletePresentation(@Param("id", ParseIntPipe) id: number){
        this.presentationService.delete(id);
    }
}