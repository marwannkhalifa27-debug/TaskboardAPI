import { ConflictException, Injectable } from '@nestjs/common';
import { CreateAuthDto, loginDto } from './dto/create-auth.dto.js';
import { UpdateAuthDto } from './dto/update-auth.dto.js';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from '../users/schemas/user.schema.js';
import bcrypt from "bcrypt"
import { generateToken } from '../utils/token.js';
import { JwtService } from '@nestjs/jwt';


const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 10)

@Injectable()
export class AuthService {

  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    private readonly jwtService: JwtService
  ) {}



  findOne(args: any) {
    return this.userModel.findOne(args);
  }

  async signup(createAuthDto: CreateAuthDto) {

    const exists = await this.findOne({ email: createAuthDto.email.toLowerCase() });
    if(exists){
      throw new ConflictException("This email is already registered")
    }

    const hashed = await bcrypt.hash(createAuthDto.password, 10)

    try {
      await this.userModel.create({
        fullName: createAuthDto.fullName,
        email: createAuthDto.email,
        password: hashed,
        age: createAuthDto.age,
        gender: createAuthDto.gender as any,
      });
      return {
        message: 'Registered successfully',
        email: createAuthDto.email,
      };
    } catch (error: any) {
      if (error?.code === 11000) {
        throw new ConflictException('Email already registered');
      }
      throw error;
    }
  }

  async login(dto: loginDto){
    const user = await this.userModel
      .findOne({ email: dto.email.toLowerCase() })
      .select("+password")


    const hashed = user?.password ?? DUMMY_HASH
    const checked = await bcrypt.compare(dto.password, hashed)

    if(!user || !checked){
      throw new Error("Email or password doesn't match")
    }

    const token = await this.jwtService.signAsync({ sub: user.id })

    return {
      message: "Logged in successfully",
      token: token
    }
  }


  async getUsers(){
    const users = await this.userModel.find()

    return {
      users: users
    }
  }
}
