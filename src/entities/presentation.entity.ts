import { Column, CreateDateColumn, DeleteDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { User } from "./user.entity";
import { PresentationStatus } from "src/entities/enums/presentation-status.enum";


@Entity()
export class Presentation {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ length: 255 })
    title: string;

    @Column({ 
        type: "text",
        nullable: true 
    })
    description: string;

    @Column({ 
        type: 'enum',
        enum: PresentationStatus, 
        default: PresentationStatus.DRAFT 
    })
    status: PresentationStatus;

    @Index()
    @ManyToOne(() => User, (user) => user.presentations, {
        nullable: false,
    })
    @JoinColumn({ name: "ownerId" })
    owner: User;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deletedAt: Date;

    @Column({ nullable: true })
    thumbnailUrl: string;
}
