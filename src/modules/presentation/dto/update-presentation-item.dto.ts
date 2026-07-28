import { ArrayMinSize, IsArray, IsInt } from "class-validator";


export class UpdatePresentationItemsDto {

    @IsArray()
    @ArrayMinSize(0)
    @IsInt({ each: true })
    itemIds: number[];
}