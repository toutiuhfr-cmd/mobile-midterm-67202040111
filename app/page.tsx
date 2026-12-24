'use client';

import { useMemo, useState } from 'react';

type DeliveryMethod = 'pickup' | 'delivery';
type MemberType = 'general' | 'stvc' | 'vip';
type PaymentType = 'full' | 'deposit';
type Step = 'order' | 'summary' | 'confirmation';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  emoji: string;
  tag?: string;
}

const PRODUCTS: Product[] = [
  {
    id: 'butter-cake',
    name: 'เค้กเนยสดปีใหม่',
    description: 'เนยสดแท้ หอมนุ่ม ขนาด 1 ปอนด์ กล่องของขวัญ',
    price: 350,
    emoji: '🎂',
    tag: 'ขายดี',
  },
  {
    id: 'butter-cookies',
    name: 'คุกกี้เนยรวมรส',
    description: 'คุกกี้โฮมเมด 3 รสชาติในกล่องเหล็ก (300g)',
    price: 220,
    emoji: '🍪',
    tag: 'ยอดนิยม',
  },
  {
    id: 'brownie-box',
    name: 'บราวนี่ดาร์กช็อกโกแลต',
    description: 'เนื้อหนึบเข้มข้น 6 ชิ้น แต่งหน้าธีมปีใหม่',
    price: 180,
    emoji: '🍫',
  },
  {
    id: 'fruit-cake',
    name: 'ฟรุตเค้กผลไม้รวม',
    description: 'หมักผลไม้แห้งข้ามเดือน หอมกลิ่นรัมและเครื่องเทศ',
    price: 420,
    emoji: '🍰',
  },
];

function SummaryCard(props: {
  subtotal: number;
  totalQty: number;
  tierDiscount: number;
  qtyDiscount: number;
  memberDiscount: number;
  couponDiscount: number;
  shippingFee: number;
  grandTotal: number;
  payNow: number;
  remainingBalance: number;
  deliveryMethod: DeliveryMethod;
  paymentType: PaymentType;
}) {
  const {
    subtotal,
    totalQty,
    tierDiscount,
    qtyDiscount,
    memberDiscount,
    couponDiscount,
    shippingFee,
    grandTotal,
    payNow,
    remainingBalance,
    deliveryMethod,
    paymentType,
  } = props;

  return (
    <div className="rounded-2xl bg-white p-4 border border-amber-200 space-y-2 text-sm">
      <div className="flex justify-between">
        <span className="text-stone-500">รวมค่าสินค้า ({totalQty} ชิ้น)</span>
        <span>฿{subtotal.toLocaleString()}</span>
      </div>
      {tierDiscount > 0 && (
        <div className="flex justify-between text-emerald-700">
          <span>ส่วนลดยอดรวม ≥ 500฿ (10%)</span>
          <span>−฿{tierDiscount.toLocaleString()}</span>
        </div>
      )}
      {qtyDiscount > 0 && (
        <div className="flex justify-between text-emerald-700">
          <span>ส่วนลดจำนวน ≥ 5 ชิ้น (5%)</span>
          <span>−฿{qtyDiscount.toLocaleString()}</span>
        </div>
      )}
      {memberDiscount > 0 && (
        <div className="flex justify-between text-emerald-700">
          <span>ส่วนลดสมาชิก</span>
          <span>−฿{memberDiscount.toLocaleString()}</span>
        </div>
      )}
      {couponDiscount > 0 && (
        <div className="flex justify-between text-emerald-700">
          <span>โค้ดส่วนลด</span>
          <span>−฿{couponDiscount.toLocaleString()}</span>
        </div>
      )}
      <div className="flex justify-between">
        <span className="text-stone-500">
          ค่าจัดส่ง ({deliveryMethod === 'pickup' ? 'รับเอง' : 'จัดส่ง'})
        </span>
        <span>{shippingFee === 0 ? 'ฟรี' : `฿${shippingFee}`}</span>
      </div>
      <div className="border-t border-dashed border-stone-300 pt-2 flex justify-between font-bold text-base text-[#7A1F2B]">
        <span>ยอดสุทธิทั้งสิ้น</span>
        <span>฿{grandTotal.toLocaleString()}</span>
      </div>
      {paymentType === 'deposit' && (
        <div className="rounded-xl bg-amber-50 p-2.5 text-xs space-y-1">
          <div className="flex justify-between font-semibold text-amber-900">
            <span>ยอดมัดจำวันนี้ (50%)</span>
            <span>฿{payNow.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-amber-800">
            <span>ยอดคงเหลือวันรับสินค้า</span>
            <span>฿{remainingBalance.toLocaleString()}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function HomePage() {
  const [step, setStep] = useState<Step>('order');
  const [quantities, setQuantities] = useState<Record<string, number>>({
    'butter-cake': 1,
    'butter-cookies': 1,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('pickup');
  const [memberType, setMemberType] = useState<MemberType>('general');
  const [couponCode, setCouponCode] = useState('');
  const [paymentType, setPaymentType] = useState<PaymentType>('full');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [orderId, setOrderId] = useState('');

  const setQtyError = (id: string, msg?: string) => {
    setErrors((prev) => {
      const next = { ...prev };
      if (msg) next[id] = msg;
      else delete next[id];
      return next;
    });
  };

  const handleStepQty = (id: string, delta: number) => {
    setQuantities((prev) => ({
      ...prev,
      [id]: Math.max(0, (prev[id] ?? 0) + delta),
    }));
    setQtyError(id);
  };

  const handleInputQty = (id: string, raw: string) => {
    if (raw === '') {
      setQuantities((prev) => ({ ...prev, [id]: 0 }));
      setQtyError(id, 'กรุณากรอกจำนวนสินค้ามากกว่า 0');
      return;
    }
    const n = Number(raw);
    if (Number.isNaN(n) || n < 0) {
      setQuantities((prev) => ({ ...prev, [id]: 0 }));
      setQtyError(id, 'ห้ามกรอกจำนวนติดลบ');
      return;
    }
    if (n === 0) {
      setQuantities((prev) => ({ ...prev, [id]: 0 }));
      setQtyError(id, 'จำนวนสินค้าต้องมากกว่า 0');
      return;
    }
    setQuantities((prev) => ({ ...prev, [id]: Math.floor(n) }));
    setQtyError(id);
  };

  const summary = useMemo(() => {
    let subtotal = 0;
    let totalQty = 0;
    for (const item of PRODUCTS) {
      const qty = quantities[item.id] ?? 0;
      if (qty > 0) {
        subtotal += item.price * qty;
        totalQty += qty;
      }
    }
    const tierDiscount = subtotal >= 500 ? Math.round(subtotal * 0.1) : 0;
    const qtyDiscount = totalQty >= 5 ? Math.round(subtotal * 0.05) : 0;
    const memberRate =
      memberType === 'vip' ? 0.08 : memberType === 'stvc' ? 0.05 : 0;
    const memberDiscount = Math.round(subtotal * memberRate);
    const code = couponCode.trim().toUpperCase();
    const couponDiscount =
      subtotal > 0 && (code === 'STVC2026' || code === 'NY2027') ? 50 : 0;
    const shippingFee =
      deliveryMethod === 'delivery' && subtotal > 0 && subtotal < 800 ? 60 : 0;
    const grandTotal = Math.max(
      0,
      subtotal -
        (tierDiscount + qtyDiscount + memberDiscount + couponDiscount) +
        shippingFee
    );
    const payNow =
      paymentType === 'deposit' ? Math.ceil(grandTotal * 0.5) : grandTotal;
    const remainingBalance = grandTotal - payNow;

    return {
      subtotal,
      totalQty,
      tierDiscount,
      qtyDiscount,
      memberDiscount,
      couponDiscount,
      shippingFee,
      grandTotal,
      payNow,
      remainingBalance,
    };
  }, [quantities, deliveryMethod, memberType, couponCode, paymentType]);

  const hasInvalidQty = Object.values(errors).some(Boolean);
  const canProceed = summary.totalQty > 0 && !hasInvalidQty;

  const resetOrder = () => {
    setQuantities({});
    setErrors({});
    setCouponCode('');
    setCustomerName('');
    setCustomerPhone('');
    setStep('order');
  };

  return (
    <div className="min-h-screen w-full bg-[#f3f0e9] overflow-x-hidden">
      <main className="mx-auto flex min-h-screen w-full max-w-[390px] flex-col bg-[#FAF6F0] shadow-xl overflow-x-hidden">
        <header className="sticky top-0 z-20 bg-[#7A1F2B] text-white px-4 py-3.5 shadow-md flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className="text-base font-semibold leading-tight truncate">
              STVC New Year Treats
            </h1>
            <p className="text-[11px] text-amber-200/90 truncate">
              สั่งจองเบเกอรี่เทศกาลปีใหม่ 2027
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-[#C89B3C] px-2.5 py-1 text-[11px] font-medium text-[#3b151a]">
            {step === 'order'
              ? '1/3 เลือกสินค้า'
              : step === 'summary'
                ? '2/3 สรุปยอด'
                : '3/3 สำเร็จ'}
          </span>
        </header>

        <div className="flex-1 p-4 pb-28 space-y-4 min-w-0">
          {step === 'order' && (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#1F4E3D]">
                  1. เลือกสินค้าเบเกอรี่
                </h2>
                <span className="text-[11px] text-stone-500">
                  ≥500฿ ลด 10% · ≥5 ชิ้น ลด 5%
                </span>
              </div>
              <div className="space-y-2.5">
                {PRODUCTS.map((item) => {
                  const qty = quantities[item.id] ?? 0;
                  const err = errors[item.id];
                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl bg-white p-3.5 border ${
                        err
                          ? 'border-red-500'
                          : qty > 0
                            ? 'border-[#C89B3C]'
                            : 'border-stone-200'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FAF6F0] text-2xl">
                          {item.emoji}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h3 className="text-sm font-semibold text-stone-800">
                              {item.name}
                            </h3>
                            {item.tag && (
                              <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-800">
                                {item.tag}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-stone-500 mt-0.5">
                            {item.description}
                          </p>
                          <div className="mt-2.5 flex items-center justify-between gap-2">
                            <div>
                              <p className="text-sm font-bold text-[#7A1F2B]">
                                ฿{item.price.toLocaleString()}
                              </p>
                              {qty > 0 && !err && (
                                <p className="text-[11px] text-[#1F4E3D]">
                                  รวม ฿{(item.price * qty).toLocaleString()}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleStepQty(item.id, -1)}
                                className="h-9 w-9 rounded-lg bg-stone-100 text-lg font-medium"
                              >
                                −
                              </button>
                              <input
                                type="number"
                                inputMode="numeric"
                                value={quantities[item.id] ?? ''}
                                onChange={(e) =>
                                  handleInputQty(item.id, e.target.value)
                                }
                                placeholder="0"
                                className={`h-9 w-12 rounded-lg border text-center text-sm font-semibold ${
                                  err
                                    ? 'border-red-500 bg-red-50 text-red-700'
                                    : 'border-stone-300'
                                }`}
                              />
                              <button
                                type="button"
                                onClick={() => handleStepQty(item.id, 1)}
                                className="h-9 w-9 rounded-lg bg-[#1F4E3D] text-lg font-medium text-white"
                              >
                                +
                              </button>
                            </div>
                          </div>
                          {err && (
                            <p className="mt-2 rounded-lg bg-red-100 px-2.5 py-1.5 text-[11px] font-medium text-red-700">
                              ⚠️ {err}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <h2 className="text-sm font-semibold text-[#1F4E3D]">
                2. วิธีรับสินค้า
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('pickup')}
                  className={`rounded-xl p-3 text-left border-2 ${
                    deliveryMethod === 'pickup'
                      ? 'border-[#1F4E3D] bg-emerald-50/70'
                      : 'border-stone-200 bg-white'
                  }`}
                >
                  <p className="text-sm font-semibold">รับที่จุดจำหน่าย</p>
                  <p className="text-[11px] text-stone-500">ฟรี ไม่มีค่าจัดส่ง</p>
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('delivery')}
                  className={`rounded-xl p-3 text-left border-2 ${
                    deliveryMethod === 'delivery'
                      ? 'border-[#1F4E3D] bg-emerald-50/70'
                      : 'border-stone-200 bg-white'
                  }`}
                >
                  <p className="text-sm font-semibold">จัดส่งถึงที่</p>
                  <p className="text-[11px] text-stone-500">
                    ฿60 (ฟรีเมื่อครบ ฿800)
                  </p>
                </button>
              </div>
            </>
          )}

          {step === 'summary' && (
            <>
              <button
                type="button"
                onClick={() => setStep('order')}
                className="text-xs font-medium text-[#1F4E3D] underline"
              >
                ← กลับไปแก้ไขรายการสินค้า
              </button>
              <div className="rounded-2xl bg-white p-4 border border-stone-200 space-y-2.5">
                <h2 className="text-sm font-semibold">ข้อมูลผู้สั่งจอง</h2>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="ชื่อ-นามสกุล ผู้สั่งจอง"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
                />
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="เบอร์โทรศัพท์ติดต่อ"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
                />
              </div>

              <div className="rounded-2xl bg-white p-4 border border-stone-200 space-y-3">
                <h2 className="text-sm font-semibold">สิทธิส่วนลดสมาชิก</h2>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'general', label: 'ทั่วไป', sub: '0%' },
                    { id: 'stvc', label: 'นศ./บุคลากร', sub: 'ลด 5%' },
                    { id: 'vip', label: 'VIP', sub: 'ลด 8%' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMemberType(m.id as MemberType)}
                      className={`rounded-xl py-2 px-1 text-center border ${
                        memberType === m.id
                          ? 'border-[#7A1F2B] bg-rose-50 text-[#7A1F2B] font-semibold'
                          : 'border-stone-200 text-stone-600'
                      }`}
                    >
                      <p className="text-xs">{m.label}</p>
                      <p className="text-[10px] opacity-80">{m.sub}</p>
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="โค้ดส่วนลด (เช่น STVC2026)"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm uppercase"
                />
              </div>

              <div className="rounded-2xl bg-white p-4 border border-stone-200 space-y-2.5">
                <h2 className="text-sm font-semibold">รูปแบบการชำระเงิน</h2>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentType('full')}
                    className={`rounded-xl p-2.5 text-center border-2 text-xs font-medium ${
                      paymentType === 'full'
                        ? 'border-[#1F4E3D] bg-emerald-50 text-[#1F4E3D]'
                        : 'border-stone-200'
                    }`}
                  >
                    ชำระเต็มจำนวน
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentType('deposit')}
                    className={`rounded-xl p-2.5 text-center border-2 text-xs font-medium ${
                      paymentType === 'deposit'
                        ? 'border-[#1F4E3D] bg-emerald-50 text-[#1F4E3D]'
                        : 'border-stone-200'
                    }`}
                  >
                    มัดจำ 50%
                  </button>
                </div>
              </div>

              <SummaryCard
                {...summary}
                deliveryMethod={deliveryMethod}
                paymentType={paymentType}
              />
            </>
          )}

          {step === 'confirmation' && (
            <div className="text-center space-y-4 py-4">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl">
                ✅
              </div>
              <h2 className="text-lg font-bold text-[#1F4E3D]">
                บันทึกคำสั่งจองสำเร็จ!
              </h2>
              <div className="rounded-2xl bg-white p-4 border border-stone-200 text-left space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-stone-500">รหัสคำสั่งจอง</span>
                  <span className="font-bold text-[#7A1F2B]">{orderId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">ผู้สั่งจอง</span>
                  <span>{customerName || 'ลูกค้าทั่วไป'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">สถานะ</span>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                    รอตรวจสอบยอดชำระ
                  </span>
                </div>
                <div className="border-t border-stone-200 pt-2 flex justify-between font-bold">
                  <span>
                    {paymentType === 'deposit'
                      ? 'ยอดมัดจำที่ต้องโอน'
                      : 'ยอดชำระทั้งสิ้น'}
                  </span>
                  <span className="text-[#1F4E3D]">
                    ฿{summary.payNow.toLocaleString()}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={resetOrder}
                className="w-full rounded-xl bg-[#1F4E3D] py-3 text-sm font-semibold text-white"
              >
                ทำรายการสั่งจองใหม่
              </button>
            </div>
          )}
        </div>

        {step !== 'confirmation' && (
          <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[390px] bg-white border-t border-stone-200 px-4 py-3 shadow-lg z-20 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] text-stone-500 truncate">
                {step === 'order'
                  ? hasInvalidQty
                    ? 'กรุณาแก้ไขจำนวนสินค้า'
                    : `เลือกแล้ว ${summary.totalQty} ชิ้น`
                  : paymentType === 'deposit'
                    ? 'ยอดมัดจำวันนี้ (50%)'
                    : 'ยอดสุทธิที่ต้องชำระ'}
              </p>
              <p className="text-lg font-bold text-[#7A1F2B] truncate">
                ฿
                {(step === 'order'
                  ? summary.subtotal
                  : summary.payNow
                ).toLocaleString()}
              </p>
            </div>
            {step === 'order' ? (
              <button
                type="button"
                disabled={!canProceed}
                onClick={() => setStep('summary')}
                className="shrink-0 rounded-xl bg-[#1F4E3D] px-4 py-3 text-sm font-semibold text-white disabled:opacity-40"
              >
                สรุปยอดสั่งซื้อ →
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setOrderId(
                    `STVC-NY-${Math.floor(1000 + Math.random() * 9000)}`
                  );
                  setStep('confirmation');
                }}
                className="shrink-0 rounded-xl bg-[#7A1F2B] px-5 py-3 text-sm font-semibold text-white"
              >
                ยืนยันคำสั่งจอง
              </button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}