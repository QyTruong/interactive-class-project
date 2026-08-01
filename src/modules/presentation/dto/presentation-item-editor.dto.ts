import { ItemType } from "src/entities/enums/presentation-type.enum";
import { PresentationItem } from "src/entities/presentationItem.entity";

export class PresentationEditorItemDto {
    id: number;
    type: ItemType;
    position: number;

    static fromEntity(presentationItem: PresentationItem,): PresentationEditorItemDto {
        return {
            id: presentationItem.item.id,
            type: presentationItem.item.type,
            position: presentationItem.position
        };
    }
}