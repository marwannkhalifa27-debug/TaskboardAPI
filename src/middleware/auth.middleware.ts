import { Request, NextFunction } from 'express'
import { verifyToken } from '../utils/token.js'
import { BadRequestException, Injectable, NestMiddleware } from '@nestjs/common'


@Injectable()
export class Authentication implements NestMiddleware{
    async use(req: Request, res: Response, next: NextFunction){
    const { authorization } = req.headers
    if(!authorization){
        throw new BadRequestException("Token doesn't match")
    }
    next()
    }
}
















export const authenticate = (req: Request & { user?: ReturnType<typeof verifyToken> }, next: NextFunction) => {
    const authHeader = req.headers.authorization
    if(!authHeader){
        return 'No token provided'
    }

    const token = authHeader.split(" ")[1]
    if(!token){
        return `Token doesn't match`
    }

    const decoded = verifyToken(token)
    req.user = decoded
    
    next()
}