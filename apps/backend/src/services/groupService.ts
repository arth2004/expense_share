import prisma from '../lib/prisma.js';

export const createGroup = async (name: string, userId: number) => {
  return prisma.group.create({
    data: {
      name,
      createdBy: userId, // foreign key ref
    //   creator: { connect: { id: userId } }, // connect creator relation
      members: { connect: [{ id: userId }] }, // add creator as first member
    },  
    include: {
      creator: { select: { id: true, name: true, email: true } },
      members: { select: { id: true, name: true, email: true } },
    },
  });
};

export const getUserGroups = async (userId: number) => {
  return prisma.group.findMany({
    where: {
      members: { some: { id: userId } }, //find groups that include this user
    },
    include: {
      creator: { select: { id: true, name: true, email: true } },
      members: { select: { id: true, name: true, email: true } },
    },
  });
};

export async function getGroupById(groupId: number) {
  return prisma.group.findUnique({
    where: { id: groupId },
    include: {
      creator: true,
      members: true,
    },
  });
}

export async function updateGroupName(groupId: number, newName: string, userId: number) {
  const group = await prisma.group.findUnique({ where: { id: groupId } });
  if (!group) throw new Error("Group not found");
  if (group.createdBy !== userId) throw new Error("Not authorized to update this group");

  return prisma.group.update({
    where: { id: groupId },
    data: { name: newName },
  });
}

export async function deleteGroup(groupId: number, userId: number) {
  const group = await prisma.group.findUnique({ where: { id: groupId } });
  if (!group) throw new Error("Group not found");
  if (group.createdBy !== userId) throw new Error("Not authorized");

  await prisma.group.delete({ where: { id: groupId } });
  return { message: "Group deleted successfully" };
}

export async function addMember(groupId: number, memberEmail: string, userId: number) {
  const group = await prisma.group.findUnique({
    where: { id: groupId },
    include: { creator: true, members: true },
  });
  if (!group) throw new Error("Group not found");
  if (group.createdBy !== userId) throw new Error("Only the creator can add members");

  const member = await prisma.user.findUnique({ where: { email: memberEmail } });
  if (!member) throw new Error("User with this email not found");

  // Check if already in group
  const already = group.members.some((m) => m.id === member.id);
  if (already) throw new Error("User already a member of this group");

  await prisma.group.update({
    where: { id: groupId },
    data: {
      members: { connect: { id: member.id } },
    },
  });

  return { message: `${member.email} added to group` };
}