
import prisma from "../config/prisma.js";
import bcrypt from "bcryptjs";
import { config } from "dotenv";
import jwt from 'jsonwebtoken';
config()


export const loginController = async (req, res) => {

    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ msg: 'Missing Fileds' });
        }

        const user = await prisma.user.findUnique(
            {
                where: { email },
                include: {
                    userRoles: {
                        include: {
                            role: true
                        },
                    },
                },
            }
        );

        if (!user) {
            return res.status(401).json({ msg: 'Invalud Credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ msg: 'Invalud Credentials' });
        }

        const token = jwt.sign({ userId: user.id, }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.json({
            token: token, user: {
                id: user.id,
                name: user.name,
                email: user.email,
                roles: user.userRoles.map(r => r.role)
            }
        })

    } catch (error) {
        console.error("Login Error:", error);
        return res.status(500).json({
            status: false,
            message: "Internal server error",
        });
    }

}
export const registerController = async (req, res) => {

    try {

        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ msg: 'Missing Fileds' });
        }

        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return res
                .status(400)
                .json({ msg: "Email already registered" });
        }

        const salt = bcrypt.genSaltSync(10);

        const hashedPassword = bcrypt.hashSync(password, salt);

        const defaultRole = await prisma.role.findUnique({
            where: { name: "User" }
        });


        if (!defaultRole) {
            return res.status(500).json({ status: false, msg: 'Default role not found' })
        }


        // const user = await prisma.user.create({
        //     data: {
        //         name,
        //         email,
        //         password: hashedPassword,
        //         roles: {
        //             connect: { id: defaultRole.id },
        //         },
        //     },
        //     include: { roles: true },
        // });

        //create user
        const result = await prisma.$transaction(async (tx) => {
            const user = await tx.user.create({
                data: {
                    name,
                    email,
                    password: hashedPassword,
                },
            });

            await tx.userRole.create({
                data: {
                    userId: user.id,
                    roleId: defaultRole.id,
                },
            });

            // Return user with roles
            return await tx.user.findUnique({
                where: { id: user.id },
                include: {
                    userRoles: {
                        include: {
                            role: true,
                        },
                    },
                },
            });
        });

        // 6. Success response
        return res.status(201).json({
            status: true,
            message: "User registered successfully",
            user: result,
        });
    } catch (error) {
        console.error("Register Error:", error);
        return res.status(500).json({
            status: false,
            message: "Internal server error",
        });
    }
};