import { Column, CreateDateColumn, Entity, JoinColumn, OneToOne, PrimaryColumn, UpdateDateColumn } from "typeorm";
import { Item } from "./item.entity";
import { SlideLayout } from "./enums/slide-layout.enum";


@Entity()
export class Slide {

    @PrimaryColumn()
    id: number;

    @OneToOne(() => Item, { onDelete: "CASCADE" })
    @JoinColumn({ name: "id" })
    item: Item;

    @Column({
        type: "enum",
        enum: SlideLayout,
        default: SlideLayout.TITLE_IMAGE_CONTENT,
    })
    layout: SlideLayout;

    @Column()
    title: string;

    @Column({ 
        type: "text", 
        nullable: true 
    })
    content: string;

    @Column({ nullable: true })
    imageUrl: string;

    @Column({ nullable: true })
    backgroundUrl: string;
}