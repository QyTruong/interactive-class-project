import { CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { User } from "./user.entity";
import { Session } from "./session.entity";


@Entity()
export class Participant {
    @PrimaryGeneratedColumn()
    id: number;
  
    @ManyToOne(() => Session, session => session.participants, {
        onDelete: 'CASCADE',
    })
    session: Session;
  
    @ManyToOne(() => User, user => user.participants, {
        onDelete: 'CASCADE',
    })
    user: User;
  
    @CreateDateColumn()
    joinedAt: Date;
}