import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from "@nestjs/common";
import { UserService } from "./user.service";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import { JwtAuthGuard } from "src/auth/guards/jwt-auth/jwt-auth.guard";


@Controller('users')
export class UserController {

    constructor(private userService: UserService) {}  

    @Get()
    async getAllUsers() {
        return this.userService.findAll();
    }

    @UseGuards(JwtAuthGuard)
    @Get('profile')
    getProfile(@Req() request){
        return this.userService.findById(request.user.id);
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    async createUser(@Body() createUserDto: CreateUserDto) {
        return this.userService.create(createUserDto);
    }

    @Patch(':id')
    @HttpCode(HttpStatus.OK)
    async updateUser(@Param('id', ParseIntPipe) id: number, @Body() updateUserDto: UpdateUserDto) {
        return this.userService.update(id, updateUserDto);
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    async deleteUser(@Param('id', ParseIntPipe) id: number) {
        await this.userService.delete(id);

        return {
            message: 'User deleted successfully',
        };
    }

    @Patch(':id/restore') 
    @HttpCode(HttpStatus.OK)
    async restoreUser(@Param('id', ParseIntPipe) id: number) {
        await this.userService.restore(id);

        return {
            message: 'User restored successfully',
        };
    }
}