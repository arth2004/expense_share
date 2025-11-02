import prisma from "../lib/prisma.js";

export const getAllUsers = async () => {
  return await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
    },
  });
};

export const createUser = async (name: string, email: string, password: string) => {
  return await prisma.user.create({
    data: { name, email, password },
  });
};