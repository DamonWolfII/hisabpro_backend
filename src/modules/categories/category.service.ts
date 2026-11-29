import { prisma } from "../../config/database";
import { AppError } from "../../utils/app-error";
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "./category.validation";

interface CategoryContext {
  dealerId: string;
}

export async function createCategory(
  context: CategoryContext,
  input: CreateCategoryInput,
) {
  const { dealerId } = context;

  if (input.parentId) {
    const parent = await prisma.category.findFirst({
      where: {
        id: input.parentId,
        dealerId,
      },
      select: { id: true },
    });

    if (!parent) {
      throw new AppError("Parent category not found.", 404);
    }
  }

  const existingCategory = await prisma.category.findFirst({
    where: {
      dealerId,
      name: {
        equals: input.name,
        mode: "insensitive",
      },
    },
    select: { id: true },
  });

  if (existingCategory) {
    throw new AppError("A category with this name already exists.", 409);
  }

  return prisma.category.create({
    data: {
      dealerId,
      name: input.name,
      description: input.description,
      parentId: input.parentId,
    },
  });
}

export async function getCategories(context: CategoryContext) {
  return prisma.category.findMany({
    where: { dealerId: context.dealerId },
    include: {
      parent: {
        select: {
          id: true,
          name: true,
        },
      },
      _count: {
        select: {
          children: true,
          products: true,
        },
      },
    },
    orderBy: [{ parentId: "asc" }, { name: "asc" }],
  });
}

export async function getCategoryById(
  context: CategoryContext,
  categoryId: string,
) {
  const category = await prisma.category.findFirst({
    where: {
      id: categoryId,
      dealerId: context.dealerId,
    },
    include: {
      parent: {
        select: {
          id: true,
          name: true,
        },
      },
      children: {
        select: {
          id: true,
          name: true,
          isActive: true,
        },
      },
      _count: {
        select: {
          children: true,
          products: true,
        },
      },
    },
  });

  if (!category) {
    throw new AppError("Category not found.", 404);
  }

  return category;
}

export async function updateCategory(
  context: CategoryContext,
  categoryId: string,
  input: UpdateCategoryInput,
) {
  const { dealerId } = context;

  const category = await prisma.category.findFirst({
    where: {
      id: categoryId,
      dealerId,
    },
    select: { id: true, parentId: true },
  });

  if (!category) {
    throw new AppError("Category not found.", 404);
  }

  if (input.parentId !== undefined && input.parentId !== null) {
    if (input.parentId === categoryId) {
      throw new AppError("A category cannot be its own parent.", 400);
    }

    const parent = await prisma.category.findFirst({
      where: {
        id: input.parentId,
        dealerId,
      },
      select: { id: true },
    });

    if (!parent) {
      throw new AppError("Parent category not found.", 404);
    }

    // Prevent moving a category beneath one of its descendants.
    let currentParentId: string | null = input.parentId;

    while (currentParentId) {
      if (currentParentId === categoryId) {
        throw new AppError(
          "A category cannot be moved beneath one of its descendants.",
          400,
        );
      }

      const currentParent: { parentId: string | null } | null =
        await prisma.category.findFirst({
          where: {
            id: currentParentId,
            dealerId,
          },
          select: { parentId: true },
        });

      currentParentId = currentParent?.parentId ?? null;
    }
  }

  if (input.name !== undefined) {
    const existingCategory = await prisma.category.findFirst({
      where: {
        dealerId,
        id: { not: categoryId },
        name: {
          equals: input.name,
          mode: "insensitive",
        },
      },
      select: { id: true },
    });

    if (existingCategory) {
      throw new AppError("A category with this name already exists.", 409);
    }
  }

  return prisma.category.update({
    where: { id: categoryId },
    data: {
      ...(input.name !== undefined && { name: input.name }),
      ...(input.description !== undefined && {
        description: input.description,
      }),
      ...(input.parentId !== undefined && {
        parentId: input.parentId,
      }),
      ...(input.isActive !== undefined && {
        isActive: input.isActive,
      }),
    },
  });
}

export async function deleteCategory(
  context: CategoryContext,
  categoryId: string,
) {
  const { dealerId } = context;

  const category = await prisma.category.findFirst({
    where: {
      id: categoryId,
      dealerId,
    },
    select: {
      id: true,
      _count: {
        select: {
          children: true,
          products: true,
        },
      },
    },
  });

  if (!category) {
    throw new AppError("Category not found.", 404);
  }

  if (category._count.children > 0) {
    throw new AppError(
      "Cannot delete a category that has child categories.",
      409,
    );
  }

  if (category._count.products > 0) {
    throw new AppError(
      "Cannot delete a category that has products assigned.",
      409,
    );
  }

  await prisma.category.delete({
    where: { id: categoryId },
  });
}
