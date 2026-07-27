import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { PresentationItem } from "./presentationItem.entity";
import { User } from "./user.entity";
import { ItemType } from "./enums/presentation-type.enum";


@Entity()
export class Item {
    @PrimaryGeneratedColumn()
    id: number;
    
    @Column({ 
        type: 'enum', 
        enum: ItemType 
    })
    type: ItemType;
    
    @OneToMany(() => PresentationItem, presentationItem => presentationItem.item)
    presentationItems: PresentationItem[];

    @Index()
    @ManyToOne(() => User, (user) => user.items, {
        nullable: false,
    })
    @JoinColumn({ name: "ownerId" })
    owner: User;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}