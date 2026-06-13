import { Type } from 'class-transformer';
import {
  IsArray,
  IsEmail,
  IsEnum,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { OrderStatus, PaymentMethod } from '../schemas/order.schema';

class OrderItemDto {
  // exactly one of product / bundle must be set
  @IsOptional()
  @IsMongoId()
  product?: string;

  @IsOptional()
  @IsMongoId()
  bundle?: string;

  @IsNumber()
  @Min(1)
  qty: number;
}

class ShippingDto {
  @IsString() fullName: string;
  @IsString() phone: string;
  @IsOptional() @IsEmail() email?: string;
  @IsString() division: string;
  @IsString() district: string;
  @IsString() area: string;
  @IsString() address: string;
  @IsOptional() @IsString() note?: string;
}

export class CreateOrderDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];

  @ValidateNested()
  @Type(() => ShippingDto)
  shipping: ShippingDto;

  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;

  @IsOptional()
  @IsString()
  paymentTxnId?: string;
}

export class UpdateOrderStatusDto {
  @IsEnum(OrderStatus)
  status: OrderStatus;
}
