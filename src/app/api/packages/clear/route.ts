import { NextResponse } from 'next/server';
import { isDbAvailable, query, update } from '@/lib/db';

// DELETE /api/packages/clear - 清空所有套餐数据
export async function DELETE() {
  try {
    const dbAvailable = await isDbAvailable();
    
    if (!dbAvailable) {
      return NextResponse.json(
        { success: false, error: '数据库不可用，无法清空数据' },
        { status: 503 }
      );
    }

    // 先查询当前数据量
    const countResult = await query<{ count: number }>('SELECT COUNT(*) as count FROM packages');
    const count = countResult[0]?.count || 0;

    // 清空表数据
    await update('TRUNCATE TABLE packages');

    return NextResponse.json({
      success: true,
      message: `已清空 packages 表，删除了 ${count} 条记录`,
      deletedCount: count,
    });
  } catch (error) {
    console.error('清空 packages 数据失败:', error);
    return NextResponse.json(
      { success: false, error: '清空数据失败' },
      { status: 500 }
    );
  }
}
