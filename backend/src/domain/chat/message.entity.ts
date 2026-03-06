import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from 'typeorm';

@Entity('messages')
export class Message {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  roomId: string;

  @Column()
  senderId: string;

  @Column()
  receiverId: string;

  @Column({ type: 'varchar', length: 500 })
  message: string;

  @CreateDateColumn()
  createdAt: Date;
}
