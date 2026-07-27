import { Column, Entity, Index, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { Presentation } from "./presentation.entity";
import { Item } from "./item.entity";


@Entity()
@Index(["presentation", "position"], { unique: true })
export class PresentationItem {

    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    position: number;

    @ManyToOne(() => Presentation, presentation => presentation.presentationItems, {
            nullable: false,
            onDelete: "CASCADE",
    })
    @JoinColumn({ name: "presentationId" })
    presentation: Presentation;

    @ManyToOne(() => Item, item => item.presentationItems, {
        nullable: false,
        onDelete: "CASCADE",
    })
    @JoinColumn({ name: "itemId" })
    item: Item;
}