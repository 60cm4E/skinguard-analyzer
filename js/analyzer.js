// SkinGuard — 성분 분석 엔진

const Analyzer = {
  /**
   * Parse raw ingredient text into individual ingredient names.
   * Supports comma-separated, newline-separated, numbered lists, and pipe-separated.
   * Handles Korean and English mixed input.
   * @param {string} text - Raw ingredient text
   * @returns {string[]} Array of cleaned ingredient name strings
   */
  parseIngredients(text) {
    if (!text || typeof text !== 'string') return [];

    let cleaned = text
      // Remove numbered list prefixes: "1.", "2)", "1:", "#1", etc.
      .replace(/(?:^|\n)\s*(?:#?\d+[\.\)\:\-]?\s*)/g, '\n')
      // Remove bullet points: "•", "·", "-", "*" at line starts
      .replace(/(?:^|\n)\s*[•·\-\*]\s*/g, '\n');

    // Split by comma, newline, pipe, or semicolon
    const parts = cleaned.split(/[,\n\|;]+/);

    const ingredients = parts
      .map(part => part.trim())
      // Remove surrounding parentheses/brackets content that wraps the whole name
      .map(part => part.replace(/^\((.+)\)$/, '$1').trim())
      // Remove empty strings
      .filter(part => part.length > 0)
      // Remove entries that are purely numeric (leftover from numbering)
      .filter(part => !/^\d+$/.test(part));

    return ingredients;
  },

  /**
   * Analyze a list of ingredient names against the database.
   * @param {string[]} ingredientNames - Array of ingredient name strings
   * @returns {object} Detailed analysis report
   */
  analyzeIngredients(ingredientNames) {
    if (!ingredientNames || !Array.isArray(ingredientNames)) {
      return this._emptyReport();
    }

    const ingredients = [];
    const dangerIngredients = [];
    const cautionIngredients = [];
    const safeIngredients = [];
    const unknownIngredients = [];
    const categories = {};
    let matched = 0;
    let unknown = 0;

    for (const name of ingredientNames) {
      const data = typeof findIngredient === 'function' ? findIngredient(name) : null;

      if (data) {
        matched++;
        const entry = { name, data, status: 'matched' };
        ingredients.push(entry);

        // Categorize by risk level
        if (data.comedogenic >= 3 || data.irritant >= 3) {
          dangerIngredients.push(entry);
        } else if (data.comedogenic === 2 || data.irritant === 2) {
          cautionIngredients.push(entry);
        } else {
          safeIngredients.push(entry);
        }

        // Count categories
        if (data.category) {
          categories[data.category] = (categories[data.category] || 0) + 1;
        }
      } else {
        unknown++;
        const entry = { name, data: null, status: 'unknown' };
        ingredients.push(entry);
        unknownIngredients.push(entry);
      }
    }

    const total = ingredientNames.length;
    const matchRate = total > 0 ? Math.round((matched / total) * 100) : 0;

    return {
      total,
      matched,
      unknown,
      matchRate,
      ingredients,
      dangerIngredients,
      cautionIngredients,
      safeIngredients,
      unknownIngredients,
      categories
    };
  },

  /**
   * Calculate safety score (0-100) from analysis report. Higher = safer.
   * @param {object} report - Analysis report from analyzeIngredients()
   * @returns {object} Score result with grade and deductions list
   */
  calculateSafetyScore(report) {
    if (!report || !report.ingredients) {
      return { score: 100, grade: 'A+', deductions: [] };
    }

    let score = 100;
    const deductions = [];

    // Deductions for danger ingredients
    for (const entry of report.dangerIngredients) {
      const { data, name } = entry;

      if (data.comedogenic >= 5) {
        score -= 15;
        deductions.push({ ingredient: name, reason: `코메도제닉 등급 ${data.comedogenic} (매우 높음)`, points: -15 });
      } else if (data.comedogenic === 4) {
        score -= 10;
        deductions.push({ ingredient: name, reason: `코메도제닉 등급 ${data.comedogenic} (높음)`, points: -10 });
      } else if (data.comedogenic === 3) {
        score -= 5;
        deductions.push({ ingredient: name, reason: `코메도제닉 등급 ${data.comedogenic} (보통)`, points: -5 });
      }

      if (data.irritant >= 5) {
        score -= 15;
        deductions.push({ ingredient: name, reason: `자극 등급 ${data.irritant} (매우 높음)`, points: -15 });
      } else if (data.irritant === 4) {
        score -= 10;
        deductions.push({ ingredient: name, reason: `자극 등급 ${data.irritant} (높음)`, points: -10 });
      } else if (data.irritant === 3) {
        score -= 5;
        deductions.push({ ingredient: name, reason: `자극 등급 ${data.irritant} (보통)`, points: -5 });
      }
    }

    // Deductions for caution ingredients
    for (const entry of report.cautionIngredients) {
      const { data, name } = entry;

      if (data.comedogenic === 2) {
        score -= 2;
        deductions.push({ ingredient: name, reason: '코메도제닉 등급 2 (약간 주의)', points: -2 });
      }

      if (data.irritant === 2) {
        score -= 2;
        deductions.push({ ingredient: name, reason: '자극 등급 2 (약간 주의)', points: -2 });
      }
    }

    // Bonus for beneficial acne-fighting ingredients
    const acneFighters = ['niacinamide', 'salicylic acid'];
    const hasAcneFighter = report.ingredients.some(entry =>
      entry.status === 'matched' &&
      acneFighters.some(fighter =>
        entry.name.toLowerCase().includes(fighter) ||
        (entry.data && entry.data.name && entry.data.name.toLowerCase().includes(fighter))
      )
    );

    if (hasAcneFighter) {
      score += 5;
      deductions.push({ ingredient: '여드름 완화 성분', reason: '나이아신아마이드/살리실산 포함 보너스', points: 5 });
    }

    // Clamp score to [0, 100]
    score = Math.max(0, Math.min(100, score));

    return {
      score,
      grade: this.getGrade(score),
      deductions
    };
  },

  /**
   * Get letter grade from numeric score.
   * @param {number} score - Safety score 0-100
   * @returns {string} Letter grade
   */
  getGrade(score) {
    if (score >= 95) return 'A+';
    if (score >= 85) return 'A';
    if (score >= 75) return 'B';
    if (score >= 60) return 'C';
    if (score >= 40) return 'D';
    return 'F';
  },

  /**
   * Compare two products side by side.
   * @param {object} product1 - First product (must have ingredients[] and report)
   * @param {object} product2 - Second product (must have ingredients[] and report)
   * @returns {object} Comparison result
   */
  compareProducts(product1, product2) {
    const names1 = (product1.ingredients || []).map(n => n.toLowerCase());
    const names2 = (product2.ingredients || []).map(n => n.toLowerCase());

    const set1 = new Set(names1);
    const set2 = new Set(names2);

    const commonIngredients = names1.filter(n => set2.has(n));
    const uniqueToProduct1 = names1.filter(n => !set2.has(n));
    const uniqueToProduct2 = names2.filter(n => !set1.has(n));

    const score1 = product1.score ?? 0;
    const score2 = product2.score ?? 0;

    const dangerCount1 = product1.report ? product1.report.dangerIngredients.length : 0;
    const dangerCount2 = product2.report ? product2.report.dangerIngredients.length : 0;

    const differences = [];

    if (score1 !== score2) {
      const better = score1 > score2 ? product1 : product2;
      differences.push(`${better.name || '제품'}의 안전 점수가 더 높습니다 (${Math.max(score1, score2)} vs ${Math.min(score1, score2)})`);
    }

    if (dangerCount1 !== dangerCount2) {
      const safer = dangerCount1 < dangerCount2 ? product1 : product2;
      differences.push(`${safer.name || '제품'}에 위험 성분이 더 적습니다`);
    }

    if (product1.report && product2.report) {
      const matchRate1 = product1.report.matchRate;
      const matchRate2 = product2.report.matchRate;
      if (Math.abs(matchRate1 - matchRate2) > 10) {
        const moreData = matchRate1 > matchRate2 ? product1 : product2;
        differences.push(`${moreData.name || '제품'}의 성분 데이터가 더 많이 확인되었습니다`);
      }
    }

    return {
      product1: { name: product1.name, score: score1, grade: product1.grade },
      product2: { name: product2.name, score: score2, grade: product2.grade },
      commonIngredients,
      uniqueToProduct1,
      uniqueToProduct2,
      commonCount: commonIngredients.length,
      differences,
      winner: score1 > score2 ? 'product1' : score2 > score1 ? 'product2' : 'tie'
    };
  },

  /**
   * Analyze a full routine (array of products).
   * @param {object[]} products - Array of product objects with ingredients and reports
   * @returns {object} Routine analysis report
   */
  analyzeRoutine(products) {
    if (!products || products.length === 0) {
      return {
        productCount: 0,
        totalIngredients: 0,
        uniqueIngredients: 0,
        duplicatedDangerIngredients: [],
        ingredientOverlaps: [],
        overallRisk: 'low',
        averageScore: 0,
        recommendations: []
      };
    }

    // Collect all ingredients and track which products contain them
    const ingredientProductMap = new Map(); // ingredient name -> [product names]
    const allDangerNames = new Map(); // danger ingredient name -> [product names]
    let totalIngredientCount = 0;
    let totalScore = 0;
    let scoredCount = 0;

    for (const product of products) {
      const names = (product.ingredients || []).map(n => n.toLowerCase());
      totalIngredientCount += names.length;

      if (typeof product.score === 'number') {
        totalScore += product.score;
        scoredCount++;
      }

      for (const name of names) {
        if (!ingredientProductMap.has(name)) {
          ingredientProductMap.set(name, []);
        }
        ingredientProductMap.get(name).push(product.name || '이름 없음');
      }

      // Track danger ingredients
      if (product.report && product.report.dangerIngredients) {
        for (const entry of product.report.dangerIngredients) {
          const lowerName = entry.name.toLowerCase();
          if (!allDangerNames.has(lowerName)) {
            allDangerNames.set(lowerName, []);
          }
          allDangerNames.get(lowerName).push(product.name || '이름 없음');
        }
      }
    }

    // Find duplicated dangerous ingredients (appear in 2+ products)
    const duplicatedDangerIngredients = [];
    for (const [name, productNames] of allDangerNames) {
      if (productNames.length >= 2) {
        duplicatedDangerIngredients.push({
          ingredient: name,
          products: productNames,
          count: productNames.length
        });
      }
    }

    // Find ingredient overlaps (any ingredient in 2+ products)
    const ingredientOverlaps = [];
    for (const [name, productNames] of ingredientProductMap) {
      if (productNames.length >= 2) {
        ingredientOverlaps.push({
          ingredient: name,
          products: productNames,
          count: productNames.length
        });
      }
    }

    // Sort overlaps by count descending
    ingredientOverlaps.sort((a, b) => b.count - a.count);

    const averageScore = scoredCount > 0 ? Math.round(totalScore / scoredCount) : 0;

    // Calculate overall risk
    let overallRisk = 'low';
    if (duplicatedDangerIngredients.length >= 3 || averageScore < 40) {
      overallRisk = 'high';
    } else if (duplicatedDangerIngredients.length >= 1 || averageScore < 60) {
      overallRisk = 'medium';
    }

    // Build recommendations
    const recommendations = [];

    if (duplicatedDangerIngredients.length > 0) {
      recommendations.push(
        `⚠️ ${duplicatedDangerIngredients.length}개의 위험 성분이 여러 제품에 중복되어 있습니다. 피부 자극이 누적될 수 있습니다.`
      );
      for (const dup of duplicatedDangerIngredients) {
        recommendations.push(
          `  → "${dup.ingredient}" 성분이 ${dup.products.join(', ')}에 포함되어 있습니다.`
        );
      }
    }

    if (ingredientOverlaps.length > products.length * 2) {
      recommendations.push('💡 많은 성분이 중복됩니다. 루틴을 단순화하는 것을 고려해 보세요.');
    }

    if (averageScore < 60) {
      recommendations.push('📊 전체 루틴의 평균 안전 점수가 낮습니다. 자극적인 제품을 교체하는 것을 권장합니다.');
    }

    return {
      productCount: products.length,
      totalIngredients: totalIngredientCount,
      uniqueIngredients: ingredientProductMap.size,
      duplicatedDangerIngredients,
      ingredientOverlaps,
      overallRisk,
      averageScore,
      averageGrade: this.getGrade(averageScore),
      recommendations
    };
  },

  /**
   * Get personalized recommendations based on analysis.
   * @param {object} report - Analysis report from analyzeIngredients()
   * @returns {string[]} Array of recommendation strings in Korean
   */
  getRecommendations(report) {
    if (!report) return [];

    const recommendations = [];

    // Recommendations based on danger ingredients
    if (report.dangerIngredients && report.dangerIngredients.length > 0) {
      recommendations.push('🚨 주의가 필요한 성분이 발견되었습니다:');

      for (const entry of report.dangerIngredients) {
        const { name, data } = entry;
        const warnings = [];

        if (data.comedogenic >= 4) {
          warnings.push('모공을 막을 가능성이 높음');
        } else if (data.comedogenic === 3) {
          warnings.push('모공을 막을 가능성이 있음');
        }

        if (data.irritant >= 4) {
          warnings.push('피부 자극 가능성이 높음');
        } else if (data.irritant === 3) {
          warnings.push('피부 자극 가능성이 있음');
        }

        recommendations.push(`  ⛔ ${name}: ${warnings.join(', ')}`);
      }

      recommendations.push('');
      recommendations.push('💡 대안 성분을 찾아보세요:');

      // Suggest alternatives based on category
      const dangerCategories = new Set(
        report.dangerIngredients
          .filter(e => e.data && e.data.category)
          .map(e => e.data.category)
      );

      const alternatives = {
        emollient: '스쿠알란, 시어버터, 호호바 오일과 같은 저자극 에몰리언트를 추천합니다.',
        surfactant: '코코일 글루타메이트, 데실 글루코사이드 등 순한 계면활성제를 추천합니다.',
        oil: '아르간 오일, 마룰라 오일 등 비코메도제닉 오일을 추천합니다.',
        silicone: '디메티콘(저코메도) 또는 실리콘 프리 제품을 고려해 보세요.',
        thickener: '잔탄검, 히알루론산 등 자극이 적은 점증제를 추천합니다.',
        fragrance: '무향료 제품을 선택하는 것이 안전합니다.',
        preservative: '페녹시에탄올 등 저자극 방부제가 포함된 제품을 추천합니다.',
        colorant: '무착색 제품을 선택하는 것이 안전합니다.'
      };

      for (const cat of dangerCategories) {
        if (alternatives[cat]) {
          recommendations.push(`  → ${alternatives[cat]}`);
        }
      }
    }

    // Recommendations based on caution ingredients
    if (report.cautionIngredients && report.cautionIngredients.length > 0) {
      recommendations.push('');
      recommendations.push('⚠️ 주의 성분:');
      for (const entry of report.cautionIngredients) {
        recommendations.push(`  ⚠️ ${entry.name}: 민감한 피부에는 자극이 될 수 있습니다.`);
      }
    }

    // Positive feedback for safe ingredients
    if (report.safeIngredients && report.safeIngredients.length > 0) {
      recommendations.push('');
      recommendations.push(`✅ ${report.safeIngredients.length}개의 안전한 성분이 확인되었습니다.`);
    }

    // Feedback for unknown ingredients
    if (report.unknownIngredients && report.unknownIngredients.length > 0) {
      recommendations.push('');
      recommendations.push(`❓ ${report.unknownIngredients.length}개의 성분이 데이터베이스에서 확인되지 않았습니다.`);
      recommendations.push('  → 확인되지 않은 성분은 안전성을 판단할 수 없으므로 추가 조사를 권장합니다.');
    }

    // General skin type tips
    if (report.dangerIngredients && report.dangerIngredients.length === 0 &&
        report.cautionIngredients && report.cautionIngredients.length === 0) {
      recommendations.push('');
      recommendations.push('🎉 위험 성분이 발견되지 않았습니다! 이 제품은 대부분의 피부 타입에 안전할 것으로 보입니다.');
    }

    // Category-based tips
    if (report.categories) {
      const cats = report.categories;
      if ((cats.humectant || 0) >= 2) {
        recommendations.push('');
        recommendations.push('💧 보습 성분이 풍부합니다. 건성 피부에 좋은 구성입니다.');
      }
      if ((cats.antioxidant || 0) >= 2) {
        recommendations.push('🛡️ 항산화 성분이 풍부합니다. 피부 보호에 도움이 됩니다.');
      }
    }

    return recommendations;
  },

  /**
   * Create an empty report structure.
   * @returns {object} Empty report
   * @private
   */
  _emptyReport() {
    return {
      total: 0,
      matched: 0,
      unknown: 0,
      matchRate: 0,
      ingredients: [],
      dangerIngredients: [],
      cautionIngredients: [],
      safeIngredients: [],
      unknownIngredients: [],
      categories: {}
    };
  }
};
