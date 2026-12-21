const round2 = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

function num(value, fallback = 0) {
  return Number.isFinite(value) ? value : fallback;
}

export function calculateUnitEconomics(input) {
  const price = num(input.price, 0);
  const orders = num(input.orders, 1);
  const platformFeePct = num(input.platformFeePct, 0);
  const paymentFeePct = num(input.paymentFeePct, 0);

  const cogs = num(input.cogs, 0);
  const freight = num(input.freight, 0);
  const duty = num(input.duty, 0);
  const fulfillment = num(input.fulfillment, 0);
  const storage = num(input.storage, 0);
  const returns = num(input.returns, 0);
  const ads = num(input.ads, 0);
  const other = num(input.other, 0);

  if (price < 0 || orders <= 0) {
    throw new Error("price must be >= 0 and orders must be > 0.");
  }

  const revenue = price * orders;
  const platformFee = revenue * (platformFeePct / 100);
  const paymentFee = revenue * (paymentFeePct / 100);
  const fees = platformFee + paymentFee;

  const fixedCostsPerOrder =
    cogs + freight + duty + fulfillment + storage + returns + other;
  const totalCosts =
    fixedCostsPerOrder * orders + ads * orders;
  const net = revenue - fees - totalCosts;
  const netPerOrder = net / orders;
  const marginPct = revenue === 0 ? 0 : (net / revenue) * 100;
  const maxAdSpendPerOrder =
    price -
    price * (platformFeePct / 100) -
    price * (paymentFeePct / 100) -
    fixedCostsPerOrder;

  const verdict = net > 0 ? "positive" : net === 0 ? "break_even" : "negative";
  const feeRate = (platformFeePct + paymentFeePct) / 100;
  const breakEvenPrice =
    feeRate >= 1 ? null : (fixedCostsPerOrder + ads) / (1 - feeRate);

  return {
    currency: input.currency ?? "CNY",
    orders: round2(orders),
    price: round2(price),
    revenue: round2(revenue),
    fees: {
      platformFeePct,
      paymentFeePct,
      platform: round2(platformFee),
      payment: round2(paymentFee),
      total: round2(fees),
    },
    costs: {
      cogs: round2(cogs * orders),
      freight: round2(freight * orders),
      duty: round2(duty * orders),
      fulfillment: round2(fulfillment * orders),
      storage: round2(storage * orders),
      returns: round2(returns * orders),
      ads: round2(ads * orders),
      other: round2(other * orders),
      total: round2(totalCosts),
    },
    net: round2(net),
    netPerOrder: round2(netPerOrder),
    marginPct: round2(marginPct),
    maxAdSpendPerOrder: round2(maxAdSpendPerOrder),
    breakEvenPrice: breakEvenPrice === null ? null : round2(breakEvenPrice),
    verdict,
    summary: `单笔结余 ${round2(netPerOrder)} ${
      input.currency ?? "CNY"
    }；结余率 ${round2(marginPct)}%；不含广告的可承受广告上限 ${round2(
      maxAdSpendPerOrder,
    )} ${input.currency ?? "CNY"}；盈亏平衡售价 ${
      breakEvenPrice === null ? "不可计算" : round2(breakEvenPrice)
    } ${input.currency ?? "CNY"}。`,
  };
}

export function compareUnitEconomics(baseInput, scenarioInput) {
  const base = calculateUnitEconomics(baseInput);
  const scenario = calculateUnitEconomics(scenarioInput);

  if (base.currency !== scenario.currency) {
    throw new Error("base and scenario must use the same currency.");
  }

  const delta = {
    netPerOrder: round2(scenario.netPerOrder - base.netPerOrder),
    marginPct: round2(scenario.marginPct - base.marginPct),
    breakEvenPrice:
      base.breakEvenPrice === null || scenario.breakEvenPrice === null
        ? null
        : round2(scenario.breakEvenPrice - base.breakEvenPrice),
    maxAdSpendPerOrder: round2(
      scenario.maxAdSpendPerOrder - base.maxAdSpendPerOrder,
    ),
  };

  const signed = (value) => `${value >= 0 ? "+" : ""}${round2(value)}`;
  const change = {
    from: base.verdict,
    to: scenario.verdict,
    changed: base.verdict !== scenario.verdict,
  };

  return {
    currency: base.currency,
    base,
    scenario,
    delta,
    verdictChange: change,
    summary: `情景对比：单笔结余 ${round2(base.netPerOrder)} → ${round2(
      scenario.netPerOrder,
    )} ${base.currency}（变化 ${signed(delta.netPerOrder)}）；结余率 ${round2(
      base.marginPct,
    )}% → ${round2(scenario.marginPct)}%（变化 ${signed(
      delta.marginPct,
    )} 个百分点）；盈亏平衡售价 ${
      base.breakEvenPrice === null || scenario.breakEvenPrice === null
        ? "不可计算"
        : `${round2(base.breakEvenPrice)} → ${round2(scenario.breakEvenPrice)} ${base.currency}`
    }；判定 ${base.verdict} → ${scenario.verdict}。`,
  };
}

export function sensitivityAnalysis(input) {
  const priceChanges = input.priceChanges ?? [-0.1, 0, 0.1];
  const adChanges = input.adChanges ?? [0, 0.5];
  if (!Array.isArray(priceChanges) || priceChanges.length === 0) {
    throw new Error("priceChanges must be a non-empty array.");
  }
  if (!Array.isArray(adChanges) || adChanges.length === 0) {
    throw new Error("adChanges must be a non-empty array.");
  }

  const base = calculateUnitEconomics(input);
  const baseAds = num(input.ads, 0);

  const rows = priceChanges.map((priceChange) => {
    const price = base.price * (1 + priceChange);
    const cells = adChanges.map((adChange) => {
      const ads = baseAds * (1 + adChange);
      const result = calculateUnitEconomics({ ...input, price, ads });
      return {
        adChange: round2(adChange),
        ads: round2(ads),
        netPerOrder: result.netPerOrder,
        marginPct: result.marginPct,
        verdict: result.verdict,
      };
    });
    return {
      priceChange: round2(priceChange),
      price: round2(price),
      cells,
    };
  });

  const flat = rows.flatMap((row) =>
    row.cells.map((cell) => ({
      priceChange: row.priceChange,
      price: row.price,
      ...cell,
    })),
  );
  const best = flat.reduce((a, b) =>
    b.netPerOrder > a.netPerOrder ? b : a,
  );
  const worst = flat.reduce((a, b) =>
    b.netPerOrder < a.netPerOrder ? b : a,
  );

  return {
    currency: base.currency,
    base,
    priceChanges: priceChanges.map(round2),
    adChanges: adChanges.map(round2),
    rows,
    best,
    worst,
    summary: `敏感性分析：共 ${flat.length} 个情景，单笔结余区间 ${worst.netPerOrder} 至 ${best.netPerOrder} ${base.currency}；最好情景为售价变化 ${signedPct(best.priceChange)}、广告变化 ${signedPct(best.adChange)}；最差情景为售价变化 ${signedPct(worst.priceChange)}、广告变化 ${signedPct(worst.adChange)}；基准单笔结余 ${base.netPerOrder} ${base.currency}。`,
  };
}

function signedPct(value) {
  const pct = Math.round((value ?? 0) * 10000) / 100;
  return `${pct >= 0 ? "+" : ""}${pct}%`;
}

export const FIVE_QUESTIONS = [
  {
    id: "fundsWithdrawable",
    order: 1,
    title: "资金能否到账",
    question: "目标平台是否支持申请人所在地区的出款？",
  },
  {
    id: "priceCoversCommission",
    order: 2,
    title: "定价能否覆盖佣金",
    question: "扣除平台佣金与支付费用后，定价能否覆盖时间与交付成本？",
  },
  {
    id: "demandFromPlatform",
    order: 3,
    title: "客户来源",
    question: "需求是否来自平台自然流量或真实搜索，而不是粉丝或群发？",
  },
  {
    id: "noCustomDevelopment",
    order: 4,
    title: "能否不依赖开发交付",
    question: "现成工具与外包服务是否足以完成启动到交付？",
  },
  {
    id: "platformWontReplace",
    order: 5,
    title: "平台是否会自行推出",
    question: "平台自建同类功能的风险是否有明确的责任主体与应对？",
  },
];

export function screenIdea(input) {
  const results = FIVE_QUESTIONS.map((question) => {
    const passed = Boolean(input[question.id]);
    return {
      order: question.order,
      id: question.id,
      title: question.title,
      passed,
    };
  });
  const firstFailure = results.find((result) => !result.passed) ?? null;

  return {
    passed: firstFailure === null,
    verdict: firstFailure === null ? "pass" : "reject",
    firstFailure,
    results,
    nextStep:
      firstFailure === null
        ? "五项均通过；进入单笔测算与证据核验。"
        : `在第 ${firstFailure.order} 问「${firstFailure.title}」终止；先解决该项，再进入下一步。`,
  };
}
