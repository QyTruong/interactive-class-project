import { Role } from "src/entities/enums/role.enum";
import { BeforeInsert, Column, CreateDateColumn, DeleteDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import * as bcrypt from 'bcrypt';
import { Exclude } from "class-transformer";
import { Presentation } from "./presentation.entity";
import { Item } from "./item.entity";
import { Participant } from "./participant.entity";

@Entity()
export class User {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true })
    username: string

    @Exclude({ toPlainOnly: true })
    @Column()
    password: string

    @Column()
    firstname: string

    @Column()
    lastname: string

    @Column({ unique: true })
    email: string

    @Column({ nullable: true })
    avatarUrl: string

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deletedAt: Date;

    @Column({ type: 'enum', enum: Role, default: Role.USER, })
    role: Role;

    @OneToMany(() => Presentation, (presentation) => presentation.owner)
    presentations: Presentation[];

    @OneToMany(() => Item, (item) => item.owner)
    items: Item[];

    @OneToMany(() => Participant, participant => participant.user)
    participants: Participant[];

    @Column({ nullable: true })
    hashedRefreshToken: string;

    @BeforeInsert()
    async hashPassword() {
        this.password = await bcrypt.hash(this.password, 10);
    }
}