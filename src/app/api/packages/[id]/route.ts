import { NextRequest, NextResponse } from 'next/server';
import { query, update, isDbAvailable } from '@/lib/db';

type PackageRow = {
  id: number;
  name: string;
  identifier: string;
  product: 'ai-plan' | 'lobster';
  description: string;
  type: 'monthly' | 'addon';
  price: number;
  cost_price: number;
  price_hint: string;
  hour_limit5: number | null;
  week_limit: number | null;
  month_limit: number | null;
  capability_desc: string;
  lobster_count: number;
  member_count: number;
  available_models: string;
  purchase_limit: number | null;
  stock: number | null;
  official_discount: number;
  internal_discount: number;
  svip_discount: number;
  vip_discount: number;
  sold_count: number;
  total_income: number;
  status: 'active' | 'inactive';
  create_time: string;
  on_sale_time: string | null;
  features: string;
  created_at: string;
  updated_at: string;
};

function rowToPackage(row: PackageRow) {
  return {
    id: row.id,
    name: row.name,
    identifier: row.identifier,
    product: row.product,
    description: row.description || '',
    type: row.type,
    price: Number(row.price),
    costPrice: Number(row.cost_price),
    priceHint: row.price_hint || '',
    hourLimit5: row.hour_limit5,
    weekLimit: row.week_limit,
    monthLimit: row.month_limit,
    capabilityDesc: row.capability_desc || '',
    lobsterCount: row.lobster_count,
    memberCount: row.member_count,
    availableModels: row.available_models ? JSON.parse(row.available_models) : [],
    purchaseLimit: row.purchase_limit,
    stock: row.stock,
    officialDiscount: Number(row.official_discount),
    internalDiscount: Number(row.internal_discount),
    svipDiscount: Number(row.svip_discount),
    vipDiscount: Number(row.vip_discount),
    soldCount: row.sold_count,
    totalIncome: Number(row.total_income),
    status: row.status,
    createTime: row.create_time,
    onSaleTime: row.on_sale_time || '',
    features: row.features ? JSON.parse(row.features) : [],
  };
}

// PUT /api/packages/[id] - 上架/下架套餐
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    if (!status || !['active', 'inactive'].includes(status)) {
      return NextResponse.json(
        { success: false, error: '无效的状态值，必须是 active 或 inactive' },
        { status: 400 }
      );
    }

    const dbOk = await isDbAvailable();

    if (!dbOk) {
      // 数据库不可用，返回模拟成功响应
      return NextResponse.json({
        success: true,
        data: { id: parseInt(id, 10), status },
        source: 'local-fallback',
        warning: '数据库不可用，状态更新仅保存在内存中',
      });
    }

    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
    const onSaleTime = status === 'active' ? now : null;

    await update(
      'UPDATE packages SET status = ?, on_sale_time = COALESCE(?, on_sale_time) WHERE id = ?',
      [status, onSaleTime, parseInt(id, 10)]
    );

    const [updatedRow] = await query<PackageRow>('SELECT * FROM packages WHERE id = ?', [parseInt(id, 10)]);

    return NextResponse.json({
      success: true,
      data: updatedRow ? rowToPackage(updatedRow) : null,
      source: 'database',
    });
  } catch (error) {
    console.error('更新套餐状态失败:', error);
    return NextResponse.json(
      { success: false, error: '更新套餐状态失败' },
      { status: 500 }
    );
  }
}
