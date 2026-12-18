import React, { useState } from 'react';
import {
  AlertCircle,
  Calculator,
  CheckCircle2,
  RotateCcw,
  ShoppingBag,
  Truck,
} from 'lucide-react';

type ShippingVerdict = '무료배송' | '추가구매 안내' | '배송비 부과';

interface CalculationResult {
  originalPrice: number;
  discountAmount: number;
  freeShippingThreshold: number;
  paymentAmount: number;
  verdict: ShippingVerdict;
  shortfall: number;
}

type ViewState =
  | { status: 'idle' }
  | { status: 'error'; message: string; detail: string }
  | { status: 'success'; data: CalculationResult };

function parseNumericValue(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === '') {
    return null;
  }
  const normalized = trimmed.replace(/,/g, '');
  if (!/^-?\d+(\.\d+)?$/.test(normalized)) {
    return null;
  }
  const num = Number(normalized);
  if (!Number.isFinite(num)) {
    return null;
  }
  return num;
}

function formatWon(value: number): string {
  return `${value.toLocaleString('ko-KR')}원`;
}

function evaluateShipping(
  originalPriceRaw: string,
  discountAmountRaw: string,
  thresholdRaw: string
): ViewState {
  const originalPrice = parseNumericValue(originalPriceRaw);
  const discountAmount = parseNumericValue(discountAmountRaw);
  const freeShippingThreshold = parseNumericValue(thresholdRaw);

  if (
    originalPrice === null ||
    discountAmount === null ||
    freeShippingThreshold === null
  ) {
    return {
      status: 'error',
      message: '값을 확인해 주세요',
      detail: '상품정가, 할인금액, 무료배송 기준을 모두 숫자로 입력해 주세요.',
    };
  }

  if (originalPrice < 0 || discountAmount < 0 || freeShippingThreshold < 0) {
    return {
      status: 'error',
      message: '값을 확인해 주세요',
      detail: '입력값은 0 이상의 숫자여야 합니다.',
    };
  }

  if (discountAmount > originalPrice) {
    return {
      status: 'error',
      message: '값을 확인해 주세요',
      detail: '할인금액은 상품정가보다 클 수 없습니다.',
    };
  }

  const paymentAmount = originalPrice - discountAmount;
  let verdict: ShippingVerdict;

  if (paymentAmount >= freeShippingThreshold) {
    verdict = '무료배송';
  } else if (paymentAmount >= freeShippingThreshold - 5000) {
    verdict = '추가구매 안내';
  } else {
    verdict = '배송비 부과';
  }

  const shortfall =
    verdict === '무료배송' ? 0 : freeShippingThreshold - paymentAmount;

  return {
    status: 'success',
    data: {
      originalPrice,
      discountAmount,
      freeShippingThreshold,
      paymentAmount,
      verdict,
      shortfall,
    },
  };
}

export default function App() {
  const [originalPriceInput, setOriginalPriceInput] = useState<string>('');
  const [discountAmountInput, setDiscountAmountInput] = useState<string>('');
  const [thresholdInput, setThresholdInput] = useState<string>('');
  const [viewState, setViewState] = useState<ViewState>({ status: 'idle' });

  const handleCalculate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setViewState(
      evaluateShipping(
        originalPriceInput,
        discountAmountInput,
        thresholdInput
      )
    );
  };

  const handleReset = () => {
    setOriginalPriceInput('');
    setDiscountAmountInput('');
    setThresholdInput('');
    setViewState({ status: 'idle' });
  };

  const applyPreset = (price: string, discount: string, threshold: string) => {
    setOriginalPriceInput(price);
    setDiscountAmountInput(discount);
    setThresholdInput(threshold);
    setViewState(evaluateShipping(price, discount, threshold));
  };

  const renderVerdictStyle = (verdict: ShippingVerdict) => {
    switch (verdict) {
      case '무료배송':
        return {
          container: 'bg-emerald-50 border-emerald-200 text-emerald-900',
          iconWrap: 'text-emerald-700',
          Icon: CheckCircle2,
          description: '결제금액이 무료배송 기준 이상입니다.',
        };
      case '추가구매 안내':
        return {
          container: 'bg-amber-50 border-amber-200 text-amber-900',
          iconWrap: 'text-amber-700',
          Icon: ShoppingBag,
          description: '무료배송 기준까지 5,000원 이하로 남았습니다.',
        };
      case '배송비 부과':
        return {
          container: 'bg-rose-50 border-rose-200 text-rose-900',
          iconWrap: 'text-rose-700',
          Icon: Truck,
          description: '무료배송 기준에 미달하여 배송비가 부과됩니다.',
        };
    }
  };

  const getProgressPercentage = (data: CalculationResult): number => {
    if (data.freeShippingThreshold <= 0) {
      return 100;
    }
    const ratio = (data.paymentAmount / data.freeShippingThreshold) * 100;
    return Math.max(0, Math.min(100, ratio));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* 필수 제목 및 제작자 표기 헤더 */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-4 flex items-center justify-between gap-4">
          <h1 className="text-base sm:text-xl font-bold tracking-tight text-slate-900 truncate">
            무료배송.결제 금액 계산기(B형)
          </h1>
          <span className="text-sm sm:text-base font-medium text-slate-700 whitespace-nowrap shrink-0">
            제작자: 이현규
          </span>
        </div>
      </header>

      {/* 메인 계산기 작업 공간 */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-5 sm:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* 왼쪽: 금액 입력 폼 */}
          <section
            aria-label="금액 입력"
            className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
          >
            <div className="pb-5 border-b border-slate-100">
              <h2 className="text-lg font-semibold text-slate-900">
                금액 입력
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                상품정가, 할인금액, 무료배송 기준을 입력한 뒤 계산하기를 누르세요.
              </p>
            </div>

            <form onSubmit={handleCalculate} noValidate className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="original-price"
                  className="block text-sm font-semibold text-slate-800 mb-2"
                >
                  상품정가
                </label>
                <div className="relative">
                  <input
                    id="original-price"
                    name="originalPrice"
                    type="text"
                    inputMode="numeric"
                    value={originalPriceInput}
                    onChange={(e) => setOriginalPriceInput(e.target.value)}
                    placeholder="예: 35000"
                    className="font-num w-full h-11 pl-4 pr-10 text-base text-slate-900 bg-white border border-slate-300 rounded-lg transition-colors placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus-visible:ring-2 focus-visible:ring-blue-600/20"
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm font-medium text-slate-500">
                    원
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="discount-amount"
                  className="block text-sm font-semibold text-slate-800 mb-2"
                >
                  할인금액
                </label>
                <div className="relative">
                  <input
                    id="discount-amount"
                    name="discountAmount"
                    type="text"
                    inputMode="numeric"
                    value={discountAmountInput}
                    onChange={(e) => setDiscountAmountInput(e.target.value)}
                    placeholder="예: 5000"
                    className="font-num w-full h-11 pl-4 pr-10 text-base text-slate-900 bg-white border border-slate-300 rounded-lg transition-colors placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus-visible:ring-2 focus-visible:ring-blue-600/20"
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm font-medium text-slate-500">
                    원
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="free-shipping-threshold"
                  className="block text-sm font-semibold text-slate-800 mb-2"
                >
                  무료배송 기준
                </label>
                <div className="relative">
                  <input
                    id="free-shipping-threshold"
                    name="freeShippingThreshold"
                    type="text"
                    inputMode="numeric"
                    value={thresholdInput}
                    onChange={(e) => setThresholdInput(e.target.value)}
                    placeholder="예: 30000"
                    className="font-num w-full h-11 pl-4 pr-10 text-base text-slate-900 bg-white border border-slate-300 rounded-lg transition-colors placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus-visible:ring-2 focus-visible:ring-blue-600/20"
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm font-medium text-slate-500">
                    원
                  </span>
                </div>
              </div>

              <div className="pt-2 flex items-center gap-3">
                <button
                  type="submit"
                  className="flex-1 h-11 px-6 inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                >
                  <Calculator className="w-4 h-4" aria-hidden="true" />
                  <span>계산하기</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="h-11 px-4 inline-flex items-center justify-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>초기화</span>
                </button>
              </div>
            </form>

            {/* 빠른 확인 예시 */}
            <div className="mt-6 pt-5 border-t border-slate-100">
              <p className="text-xs font-medium text-slate-500 mb-2.5">
                빠른 예시 채우기
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => applyPreset('35000', '3000', '30000')}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  무료배송 (35,000 - 3,000)
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('30000', '3000', '30000')}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  추가구매 (30,000 - 3,000)
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('25000', '4000', '30000')}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  배송비 부과 (25,000 - 4,000)
                </button>
              </div>
            </div>
          </section>

          {/* 오른쪽: 계산 결과 및 판정 */}
          <section
            aria-label="계산 결과"
            aria-live="polite"
            className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
          >
            <div className="pb-5 border-b border-slate-100">
              <h2 className="text-lg font-semibold text-slate-900">
                계산 결과
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                결제금액과 무료배송 판정 결과가 표시됩니다.
              </p>
            </div>

            {viewState.status === 'idle' && (
              <div className="mt-6 space-y-6">
                <div className="py-8 text-center border border-dashed border-slate-200 rounded-lg bg-slate-50/50 px-4">
                  <p className="text-sm font-medium text-slate-700">
                    아직 계산 결과가 없습니다
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    왼쪽 입력칸에 금액을 입력하고 ‘계산하기’ 버튼을 눌러주세요.
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-slate-500 mb-3">
                    판정 기준 안내
                  </h3>
                  <dl className="divide-y divide-slate-100 text-sm border border-slate-200 rounded-lg">
                    <div className="flex items-center justify-between px-4 py-3">
                      <dt className="font-semibold text-emerald-700">
                        무료배송
                      </dt>
                      <dd className="text-slate-600 text-right">
                        결제금액 ≥ 무료배송 기준
                      </dd>
                    </div>
                    <div className="flex items-center justify-between px-4 py-3">
                      <dt className="font-semibold text-amber-700">
                        추가구매 안내
                      </dt>
                      <dd className="text-slate-600 text-right">
                        기준 − 5,000원 ≤ 결제금액 &lt; 기준
                      </dd>
                    </div>
                    <div className="flex items-center justify-between px-4 py-3">
                      <dt className="font-semibold text-rose-700">
                        배송비 부과
                      </dt>
                      <dd className="text-slate-600 text-right">
                        결제금액 &lt; 기준 − 5,000원
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            )}

            {viewState.status === 'error' && (
              <div
                role="alert"
                className="mt-6 p-5 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3"
              >
                <AlertCircle
                  className="w-5 h-5 text-red-600 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-base font-bold text-red-800">
                    {viewState.message}
                  </p>
                  <p className="mt-1 text-sm text-red-700">
                    {viewState.detail}
                  </p>
                </div>
              </div>
            )}

            {viewState.status === 'success' && (() => {
              const { data } = viewState;
              const style = renderVerdictStyle(data.verdict);
              const VerdictIcon = style.Icon;
              const progress = getProgressPercentage(data);

              return (
                <div className="mt-6 space-y-6">
                  {/* 핵심 결과: 결제금액 & 판정 */}
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-100">
                    <div>
                      <span className="text-xs font-medium text-slate-500">
                        결제금액
                      </span>
                      <p className="font-num mt-1 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
                        {formatWon(data.paymentAmount)}
                      </p>
                    </div>

                    <div
                      className={`inline-flex items-center gap-2 px-3.5 py-2 border rounded-lg ${style.container} self-start sm:self-auto`}
                    >
                      <VerdictIcon
                        className={`w-4 h-4 shrink-0 ${style.iconWrap}`}
                        aria-hidden="true"
                      />
                      <span className="text-sm font-bold whitespace-nowrap">
                        {data.verdict}
                      </span>
                    </div>
                  </div>

                  {/* 판정 설명 및 부족분 안내 (무료배송이 아닐 때만 표시) */}
                  <div className={`p-4 border rounded-lg ${style.container}`}>
                    <p className="text-sm font-medium">{style.description}</p>
                    {data.verdict !== '무료배송' && (
                      <p className="mt-1.5 text-base font-bold font-num">
                        {formatWon(data.shortfall)} 더 구매하면 무료배송
                      </p>
                    )}
                  </div>

                  {/* 무료배송 기준 달성도 바 */}
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
                      <span>무료배송 기준 달성률</span>
                      <span className="font-num font-semibold text-slate-900">
                        {formatWon(data.paymentAmount)} /{' '}
                        {formatWon(data.freeShippingThreshold)}
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-200 rounded-full ${
                          data.verdict === '무료배송'
                            ? 'bg-emerald-600'
                            : data.verdict === '추가구매 안내'
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                        }`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  {/* 금액 상세 내역 */}
                  <dl className="divide-y divide-slate-100 border-t border-slate-100 text-sm">
                    <div className="flex items-center justify-between py-3">
                      <dt className="text-slate-600">상품정가</dt>
                      <dd className="font-num font-medium text-slate-900">
                        {formatWon(data.originalPrice)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <dt className="text-slate-600">할인금액</dt>
                      <dd className="font-num font-medium text-slate-900">
                        -{formatWon(data.discountAmount)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <dt className="font-semibold text-slate-900">결제금액</dt>
                      <dd className="font-num font-bold text-slate-900">
                        {formatWon(data.paymentAmount)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <dt className="text-slate-600">무료배송 기준</dt>
                      <dd className="font-num font-medium text-slate-900">
                        {formatWon(data.freeShippingThreshold)}
                      </dd>
                    </div>
                    {data.verdict !== '무료배송' && (
                      <div className="flex items-center justify-between py-3">
                        <dt className="text-slate-600">부족금액</dt>
                        <dd className="font-num font-semibold text-rose-700">
                          {formatWon(data.shortfall)}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>
              );
            })()}
          </section>
        </div>
      </main>
    </div>
  );
}
