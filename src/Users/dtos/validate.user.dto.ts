import {
    IsOptional,
} from 'class-validator';

export class ValidateUserDto {
    @IsOptional()
    name?: string;

    @IsOptional()
    email?: string;
    
    @IsOptional()
    avatar?: string;
}