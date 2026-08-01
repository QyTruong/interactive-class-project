import { PresentationStatus } from "src/entities/enums/presentation-status.enum";
import { Presentation } from "src/entities/presentation.entity";
import { PresentationEditorItemDto } from "./presentation-item-editor.dto";

export class PresentationEditorDto {
    id: number;
    title: string;
    description: string;
    status: PresentationStatus;
    items: PresentationEditorItemDto[];

    static fromEntity(presentation: Presentation): PresentationEditorDto {

        return {
            id: presentation.id,
            title: presentation.title,
            description: presentation.description,
            status: presentation.status,
            items: presentation.presentationItems.map(PresentationEditorItemDto.fromEntity)
        };
    }
}