import { IsString, IsNotEmpty, IsNumber, Min, IsOptional } from 'class-validator';

export class CreateMessageDto {
    @IsString()
    @IsNotEmpty()
    content: string;
}

export class BulkCreateMessageDto extends CreateMessageDto {
    @IsNumber()
    @Min(1)
    count: number;
}
