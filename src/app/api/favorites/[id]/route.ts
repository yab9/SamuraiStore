import { NextRequest, NextResponse } from "next/server";
import { executeQuery } from "@/lib/db";
import { getAuthUser, type AuthUser } from "@/lib/auth";

interface FavoriteData {
  id: number;
  productId: number;
  userId: number;
  createdAt: string;
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user: AuthUser | null = await getAuthUser();
    if (!user) {
      return NextResponse.json({ message: "ログインしてください。" }, { status: 401 });
    }

    const { id } = await context.params;

    const productId = parseInt(id, 10);

    const result = await executeQuery<FavoriteData>(`
          SELECT
          id
          ,product_id as productId
          ,user_id as userId
          ,created_at	as createdAt
          FROM favorites
          WHERE user_id = ?
          AND product_id = ?
          ORDER BY created_at DESC;`,
      [user.userId, productId]
    );


    if (result.length === 0) {
      return NextResponse.json(false);
    } else {
      return NextResponse.json(true);
    }
  } catch (error) {
    console.error("お気に入り商品取得エラー:", error);
    return NextResponse.json(
      { error: "サーバーエラーが発生しました。" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user: AuthUser | null = await getAuthUser();
    if (!user) {
      return NextResponse.json({ message: "ログインしてください。" }, { status: 401 });
    }

    const { id } = await context.params;

    const productId = parseInt(id, 10);


    const existing = await executeQuery<FavoriteData>(
      "SELECT * FROM favorites WHERE user_id = ? AND product_id = ?;",
      [user.userId, productId]
    );
    if (existing.length === 0) {
      return NextResponse.json(
        { message: "商品が見つかりませんでした。" },
        { status: 404 }
      );
    }

    await executeQuery(`
      DELETE 
      FROM favorites
      WHERE user_id = ?
      AND product_id = ?;`,
      [user.userId, productId]
    );

    return NextResponse.json({ message: "お気に入りを解除しました。" }, { status: 200 });
  } catch (error) {
    console.error("お気に入り解除削除エラー：", error);
    return NextResponse.json(
      { message: "サーバーエラーが発生しました。" },
      { status: 500 }
    );
  }
}