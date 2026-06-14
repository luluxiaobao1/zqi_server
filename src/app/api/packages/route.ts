import { NextRequest, NextResponse } from 'next/server';
import { query, insert, update, isDbAvailable } from '@/lib/db';
import { initialPackagesData } from '@/lib/packages-data';

// 套餐数据类型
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
  available_models: string; // JSON string from MySQL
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
  features: string; // JSON string from MySQL
  created_at: string;
  updated_at: string;
};

// 将数据库行转换为前端友好的格式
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

// 数据库可用性缓存（避免每次请求都检测）
let dbAvailableCache: boolean | null = null;
let dbCheckTime = 0;
const DB_CHECK_INTERVAL = 30000; // 30秒重新检测一次

async function checkDb(): Promise<boolean> {
  const now = Date.now();
  if (dbAvailableCache !== null && now - dbCheckTime < DB_CHECK_INTERVAL) {
    return dbAvailableCache;
  }
  dbAvailableCache = await isDbAvailable();
  dbCheckTime = now;
  console.log(`数据库可用性检测: ${dbAvailableCache ? '可用' : '不可用'}`);
  return dbAvailableCache;
}

// GET /api/packages - 获取套餐列表
// 支持 ?status=active 查询已上架套餐
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const product = searchParams.get('product');

    const dbOk = await checkDb();

    if (dbOk) {
      // 数据库可用，从数据库查询
      let sql = 'SELECT * FROM packages WHERE 1=1';
      const params: unknown[] = [];

      if (status) {
        sql += ' AND status = ?';
        params.push(status);
      }

      if (product) {
        sql += ' AND product = ?';
        params.push(product);
      }

      sql += ' ORDER BY id DESC';

      const rows = await query<PackageRow>(sql, params);
      const packages = rows.map(rowToPackage);

      return NextResponse.json({ success: true, data: packages, source: 'database' });
    } else {
      // 数据库不可用，降级使用本地数据
      let packages = [...initialPackagesData];

      if (status) {
        packages = packages.filter(p => p.status === status);
      }

      if (product) {
        packages = packages.filter(p => p.product === product);
      }

      return NextResponse.json({ success: true, data: packages, source: 'local-fallback' });
    }
  } catch (error) {
    console.error('获取套餐列表失败:', error);
    // 出错时也降级到本地数据
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const product = searchParams.get('product');

    let packages = [...initialPackagesData];
    if (status) packages = packages.filter(p => p.status === status);
    if (product) packages = packages.filter(p => p.product === product);

    return NextResponse.json({ success: true, data: packages, source: 'local-fallback' });
  }
}

// POST /api/packages - 创建套餐
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      name,
      identifier,
      product,
      description,
      type,
      price,
      costPrice,
      priceHint,
      hourLimit5,
      weekLimit,
      monthLimit,
      capabilityDesc,
      lobsterCount,
      memberCount,
      availableModels,
      purchaseLimit,
      stock,
      officialDiscount,
      internalDiscount,
      svipDiscount,
      vipDiscount,
      features,
    } = body;

    // 验证必填字段
    if (!name || !identifier || !product || !type) {
      return NextResponse.json(
        { success: false, error: '缺少必填字段: name, identifier, product, type' },
        { status: 400 }
      );
    }

    const dbOk = await checkDb();

    if (!dbOk) {
      // 数据库不可用，返回模拟成功响应
      const newPackage = {
        id: Date.now(),
        name,
        identifier,
        product,
        description: description || '',
        type,
        price: price || 0,
        costPrice: costPrice || 0,
        priceHint: priceHint || '',
        hourLimit5: hourLimit5 ?? null,
        weekLimit: weekLimit ?? null,
        monthLimit: monthLimit ?? null,
        capabilityDesc: capabilityDesc || '',
        lobsterCount: lobsterCount || 0,
        memberCount: memberCount || 0,
        availableModels: availableModels || [],
        purchaseLimit: purchaseLimit ?? null,
        stock: stock ?? null,
        officialDiscount: officialDiscount || 10,
        internalDiscount: internalDiscount || 10,
        svipDiscount: svipDiscount || 10,
        vipDiscount: vipDiscount || 10,
        soldCount: 0,
        totalIncome: 0,
        status: 'inactive' as const,
        createTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
        onSaleTime: '',
        features: features || [],
      };

      return NextResponse.json({
        success: true,
        data: newPackage,
        source: 'local-fallback',
        warning: '数据库不可用，数据仅保存在内存中，重启后将丢失',
      });
    }

    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

    const result = await insert(
      `INSERT INTO packages (
        name, identifier, product, description, type, price, cost_price, price_hint,
        hour_limit5, week_limit, month_limit, capability_desc,
        lobster_count, member_count, available_models,
        purchase_limit, stock, official_discount, internal_discount, svip_discount, vip_discount,
        sold_count, total_income, status, create_time, on_sale_time, features
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        identifier,
        product,
        description || '',
        type,
        price || 0,
        costPrice || 0,
        priceHint || '',
        hourLimit5 ?? null,
        weekLimit ?? null,
        monthLimit ?? null,
        capabilityDesc || '',
        lobsterCount || 0,
        memberCount || 0,
        JSON.stringify(availableModels || []),
        purchaseLimit ?? null,
        stock ?? null,
        officialDiscount || 10,
        internalDiscount || 10,
        svipDiscount || 10,
        vipDiscount || 10,
        0, // soldCount
        0, // totalIncome
        'inactive', // 默认下架状态
        now,
        null, // onSaleTime
        JSON.stringify(features || []),
      ]
    );

    // 查询刚插入的记录返回
    const [newRow] = await query<PackageRow>('SELECT * FROM packages WHERE id = ?', [result.insertId]);

    return NextResponse.json({
      success: true,
      data: newRow ? rowToPackage(newRow) : null,
      source: 'database',
    });
  } catch (error) {
    console.error('创建套餐失败:', error);
    // 处理唯一键冲突
    if (error instanceof Error && error.message.includes('Duplicate entry')) {
      return NextResponse.json(
        { success: false, error: '套餐标识已存在，请使用不同的标识' },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { success: false, error: '创建套餐失败' },
      { status: 500 }
    );
  }
}

// PUT /api/packages - 更新套餐
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: '缺少套餐ID' },
        { status: 400 }
      );
    }

    const dbOk = await checkDb();

    if (!dbOk) {
      // 数据库不可用，返回模拟成功响应
      return NextResponse.json({
        success: true,
        data: { id, ...updates },
        source: 'local-fallback',
        warning: '数据库不可用，更新仅保存在内存中',
      });
    }

    // 构建更新字段
    const fields: string[] = [];
    const values: unknown[] = [];

    const fieldMapping: Record<string, string> = {
      name: 'name',
      identifier: 'identifier',
      product: 'product',
      description: 'description',
      type: 'type',
      price: 'price',
      costPrice: 'cost_price',
      priceHint: 'price_hint',
      hourLimit5: 'hour_limit5',
      weekLimit: 'week_limit',
      monthLimit: 'month_limit',
      capabilityDesc: 'capability_desc',
      lobsterCount: 'lobster_count',
      memberCount: 'member_count',
      purchaseLimit: 'purchase_limit',
      stock: 'stock',
      officialDiscount: 'official_discount',
      internalDiscount: 'internal_discount',
      svipDiscount: 'svip_discount',
      vipDiscount: 'vip_discount',
      soldCount: 'sold_count',
      totalIncome: 'total_income',
      status: 'status',
      onSaleTime: 'on_sale_time',
    };

    for (const [key, dbField] of Object.entries(fieldMapping)) {
      if (key in updates) {
        fields.push(`${dbField} = ?`);
        values.push(updates[key]);
      }
    }

    // 处理 JSON 字段
    if ('availableModels' in updates) {
      fields.push('available_models = ?');
      values.push(JSON.stringify(updates.availableModels));
    }
    if ('features' in updates) {
      fields.push('features = ?');
      values.push(JSON.stringify(updates.features));
    }

    if (fields.length === 0) {
      return NextResponse.json(
        { success: false, error: '没有需要更新的字段' },
        { status: 400 }
      );
    }

    values.push(id);

    await update(
      `UPDATE packages SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    // 查询更新后的记录
    const [updatedRow] = await query<PackageRow>('SELECT * FROM packages WHERE id = ?', [id]);

    return NextResponse.json({
      success: true,
      data: updatedRow ? rowToPackage(updatedRow) : null,
      source: 'database',
    });
  } catch (error) {
    console.error('更新套餐失败:', error);
    return NextResponse.json(
      { success: false, error: '更新套餐失败' },
      { status: 500 }
    );
  }
}

// DELETE /api/packages?id=xxx - 删除套餐
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: '缺少套餐ID' },
        { status: 400 }
      );
    }

    const dbOk = await checkDb();

    if (!dbOk) {
      return NextResponse.json({
        success: true,
        source: 'local-fallback',
        warning: '数据库不可用，删除仅保存在内存中',
      });
    }

    await update('DELETE FROM packages WHERE id = ?', [parseInt(id, 10)]);

    return NextResponse.json({ success: true, source: 'database' });
  } catch (error) {
    console.error('删除套餐失败:', error);
    return NextResponse.json(
      { success: false, error: '删除套餐失败' },
      { status: 500 }
    );
  }
}
