import { NextResponse, NextRequest } from "next/server";
import { executeQuery } from "@/lib/db";
import { getAuthUser, type AuthUser } from "@/lib/auth";

export type FavoriteData = {
  id: number;
  productId: number;
  userId: number;
  createdAt: string;
}

// お気に入りデータを取得
export async function GET() {
  try {
    const user: AuthUser | null = await getAuthUser();
    if (!user) {
      return NextResponse.json({ message: "ログインしてください。" }, { status: 401 });
    }

    // ユーザーIDに紐づくお気に入り情報を取得
    const favoritesData = await executeQuery<FavoriteData>(`
      SELECT
      id
      ,product_id as productId
      ,user_id as userId
      ,created_at	as createdAt
      FROM favorites
      WHERE user_id = ?
      ORDER BY created_at DESC;`,
      [user.userId]
    );

    return NextResponse.json(favoritesData);
  } catch (err) {
    console.error("お気に入り取得エラー：", err);
    return NextResponse.json({ message: "サーバーエラーが発生しました。" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user: AuthUser | null = await getAuthUser();
    if (!user) {
      return NextResponse.json({ message: 'ログインしてください。' }, { status: 401 });
    }

    const { productId }: {
      productId: number;
    } = await request.json();

    const product = await executeQuery<{ id: number; name: string; price: number }>(`
      SELECT id, name, price
      FROM products
      WHERE id  = ?;
    `, [productId]);


    if (product.length === 0) {
      return NextResponse.json({ message: "商品が見つかりませんでした。" }, { status: 404 });
    }

    // お気に入り情報をfavoritesテーブルに追加
    await executeQuery(`
       INSERT IGNORE INTO favorites (product_id, user_id)
      VALUES (?, ?);
    `, [productId, user.userId]);

    return NextResponse.json({ message: 'お気に入りを登録しました。' }, { status: 201 });
  } catch (err) {
    console.error('お気に入り登録エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}