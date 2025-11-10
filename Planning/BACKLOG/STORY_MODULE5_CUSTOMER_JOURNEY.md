# Module 5: Customer Journey Intelligence - Advanced Attribution & Lifetime Value

> **Story ID**: STORY-M5  
> **Epic**: PHASE2_ADVANCED_ANALYTICS_EPIC  
> **Created**: 2025-11-09  
> **Status**: Blocked (Requires Phase 2A Foundation)  
> **Priority**: High  
> **Estimated Effort**: 4 weeks  
> **Module Goal**: Map complete customer journeys from discovery to loyalty, predict lifetime value, and optimize every touchpoint for maximum business impact

## User Story

**As a business owner seeking to maximize customer value and retention**, I want comprehensive customer journey intelligence and predictive analytics **so that** I can understand the complete customer experience, predict future behavior, and optimize touchpoints to increase lifetime value and reduce churn.

## Module Summary

Customer Journey Intelligence transforms basic customer tracking into sophisticated behavioral analysis and predictive modeling. This module provides multi-touch attribution, customer lifetime value prediction, retention analysis, advanced segmentation, and journey optimization insights. The focus is on understanding customers holistically to maximize their value and create lasting relationships.

## Acceptance Criteria

### Multi-Touch Attribution Modeling
- [ ] **AC-M5-1**: Complete customer journey mapping from first touch to post-purchase across all channels
- [ ] **AC-M5-2**: Attribution model flexibility (first-touch, last-touch, linear, time-decay, position-based)
- [ ] **AC-M5-3**: Cross-device journey tracking connecting mobile, desktop, and in-store interactions
- [ ] **AC-M5-4**: Touchpoint value analysis showing true contribution of each marketing channel
- [ ] **AC-M5-5**: Journey visualization with interactive timeline and touchpoint details

### Customer Lifetime Value Prediction
- [ ] **AC-M5-6**: ML-powered CLV prediction with 85%+ accuracy for existing customers
- [ ] **AC-M5-7**: New customer CLV estimation based on early behavior patterns
- [ ] **AC-M5-8**: CLV segmentation categorizing customers by predicted value (high, medium, low)
- [ ] **AC-M5-9**: CLV optimization recommendations for increasing customer value
- [ ] **AC-M5-10**: ROI analysis for customer acquisition costs versus predicted lifetime value

### Retention Analysis & Churn Prevention
- [ ] **AC-M5-11**: Churn probability scoring with 30-day advance warning for at-risk customers
- [ ] **AC-M5-12**: Retention cohort analysis tracking customer loyalty over time
- [ ] **AC-M5-13**: Churn reason identification and categorization for targeted prevention
- [ ] **AC-M5-14**: Win-back campaign triggers and automation for churned customers
- [ ] **AC-M5-15**: Customer health scoring combining engagement, satisfaction, and purchase patterns

### Advanced Customer Segmentation
- [ ] **AC-M5-16**: Behavioral segmentation based on purchase patterns, preferences, and engagement
- [ ] **AC-M5-17**: Value-based segmentation prioritizing high-value customers and growth potential
- [ ] **AC-M5-18**: Lifecycle stage segmentation (new, active, at-risk, churned, won-back)
- [ ] **AC-M5-19**: Predictive segmentation identifying future high-value customers
- [ ] **AC-M5-20**: Dynamic segment updates based on real-time behavior changes

### Journey Optimization Intelligence
- [ ] **AC-M5-21**: Touchpoint effectiveness analysis identifying optimization opportunities
- [ ] **AC-M5-22**: Customer experience bottleneck identification across the entire journey
- [ ] **AC-M5-23**: Personalization recommendations based on journey patterns and preferences
- [ ] **AC-M5-24**: Cross-sell and upsell opportunity identification at optimal journey moments
- [ ] **AC-M5-25**: Journey completion optimization with specific improvement recommendations

## Technical Implementation Details

### Multi-Touch Attribution Engine
```typescript
interface CustomerJourney {
  customerId: string;
  journeyId: string;
  startDate: Date;
  endDate?: Date;
  status: 'active' | 'converted' | 'churned';
  touchpoints: JourneyTouchpoint[];
  conversions: Conversion[];
  attribution: AttributionAnalysis;
  devices: DeviceJourney[];
  totalValue: number;
}

interface JourneyTouchpoint {
  timestamp: Date;
  channel: string;
  source: string;
  medium: string;
  campaign: string;
  content: string;
  device: 'mobile' | 'desktop' | 'tablet';
  location: string;
  page: string;
  action: string;
  value?: number;
  sessionId: string;
}

// Multi-touch attribution calculator
class AttributionEngine {
  calculateAttribution(journey: CustomerJourney, model: AttributionModel): AttributionResult {
    const touchpoints = journey.touchpoints;
    const totalValue = journey.totalValue;
    
    switch (model) {
      case 'time_decay':
        return this.calculateTimeDecayAttribution(touchpoints, totalValue);
      case 'position_based':
        return this.calculatePositionBasedAttribution(touchpoints, totalValue);
      case 'linear':
        return this.calculateLinearAttribution(touchpoints, totalValue);
      case 'first_touch':
        return this.calculateFirstTouchAttribution(touchpoints, totalValue);
      case 'last_touch':
        return this.calculateLastTouchAttribution(touchpoints, totalValue);
      default:
        return this.calculateCustomAttribution(touchpoints, totalValue, model);
    }
  }
  
  private calculateTimeDecayAttribution(touchpoints: JourneyTouchpoint[], totalValue: number): AttributionResult {
    const decayRate = 0.7; // 30% decay per day
    const lastTouchpoint = touchpoints[touchpoints.length - 1];
    
    const weights = touchpoints.map(tp => {
      const daysBefore = (lastTouchpoint.timestamp.getTime() - tp.timestamp.getTime()) / (1000 * 60 * 60 * 24);
      return Math.pow(decayRate, daysBefore);
    });
    
    const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
    
    return touchpoints.map((tp, index) => ({
      touchpoint: tp,
      attributedValue: (weights[index] / totalWeight) * totalValue,
      attributionPercentage: (weights[index] / totalWeight) * 100
    }));
  }
  
  private calculatePositionBasedAttribution(touchpoints: JourneyTouchpoint[], totalValue: number): AttributionResult {
    if (touchpoints.length === 1) {
      return [{ touchpoint: touchpoints[0], attributedValue: totalValue, attributionPercentage: 100 }];
    }
    
    if (touchpoints.length === 2) {
      return [
        { touchpoint: touchpoints[0], attributedValue: totalValue * 0.5, attributionPercentage: 50 },
        { touchpoint: touchpoints[1], attributedValue: totalValue * 0.5, attributionPercentage: 50 }
      ];
    }
    
    // 40% first touch, 40% last touch, 20% distributed among middle touches
    const firstTouchValue = totalValue * 0.4;
    const lastTouchValue = totalValue * 0.4;
    const middleTouchValue = totalValue * 0.2;
    const middleTouchPoints = touchpoints.length - 2;
    const valuePerMiddleTouch = middleTouchValue / middleTouchPoints;
    
    return touchpoints.map((tp, index) => {
      if (index === 0) {
        return { touchpoint: tp, attributedValue: firstTouchValue, attributionPercentage: 40 };
      } else if (index === touchpoints.length - 1) {
        return { touchpoint: tp, attributedValue: lastTouchValue, attributionPercentage: 40 };
      } else {
        return { 
          touchpoint: tp, 
          attributedValue: valuePerMiddleTouch, 
          attributionPercentage: (20 / middleTouchPoints) 
        };
      }
    });
  }
}
```

### Customer Lifetime Value Predictor
```typescript
interface CLVPrediction {
  customerId: string;
  predictedCLV: number;
  confidence: number;
  timeframe: number; // months
  factors: CLVFactors;
  segment: 'high_value' | 'medium_value' | 'low_value';
  recommendations: string[];
  churnRisk: number;
}

interface CLVFactors {
  purchaseFrequency: number;
  averageOrderValue: number;
  customerLifespan: number;
  marginRate: number;
  seasonalityFactor: number;
  engagementScore: number;
  satisfactionScore: number;
}

// CLV prediction machine learning model
class CLVPredictor {
  private model: tf.LayersModel;
  
  async predictCLV(customerId: string): Promise<CLVPrediction> {
    const customerData = await this.getCustomerFeatures(customerId);
    const features = this.preprocessFeatures(customerData);
    
    const prediction = this.model.predict(features) as tf.Tensor;
    const clvValue = await prediction.data();
    
    const factors = this.calculateCLVFactors(customerData);
    const confidence = this.calculateConfidence(features, clvValue[0]);
    const segment = this.segmentCustomer(clvValue[0]);
    
    return {
      customerId,
      predictedCLV: clvValue[0],
      confidence,
      timeframe: 24, // 2 years
      factors,
      segment,
      recommendations: this.generateCLVRecommendations(factors, segment),
      churnRisk: await this.predictChurnRisk(customerId)
    };
  }
  
  private calculateCLVFactors(customerData: CustomerData): CLVFactors {
    const orders = customerData.orders;
    const totalSpent = orders.reduce((sum, order) => sum + order.value, 0);
    const daysSinceFirstOrder = (new Date().getTime() - orders[0].date.getTime()) / (1000 * 60 * 60 * 24);
    
    return {
      purchaseFrequency: orders.length / (daysSinceFirstOrder / 30), // orders per month
      averageOrderValue: totalSpent / orders.length,
      customerLifespan: daysSinceFirstOrder / 30, // months
      marginRate: this.calculateMarginRate(orders),
      seasonalityFactor: this.calculateSeasonalityFactor(orders),
      engagementScore: this.calculateEngagementScore(customerData),
      satisfactionScore: this.calculateSatisfactionScore(customerData)
    };
  }
  
  private generateCLVRecommendations(factors: CLVFactors, segment: string): string[] {
    const recommendations: string[] = [];
    
    if (factors.purchaseFrequency < 0.5) {
      recommendations.push('Increase purchase frequency with targeted email campaigns and personalized offers');
    }
    
    if (factors.averageOrderValue < 100) {
      recommendations.push('Implement upselling and cross-selling strategies to increase order value');
    }
    
    if (factors.engagementScore < 0.7) {
      recommendations.push('Improve customer engagement through content marketing and loyalty programs');
    }
    
    if (segment === 'high_value') {
      recommendations.push('Provide VIP treatment and exclusive offers to maintain loyalty');
    } else if (segment === 'low_value') {
      recommendations.push('Focus on activation campaigns to increase initial engagement and purchases');
    }
    
    return recommendations;
  }
}
```

### Churn Prediction & Retention Analysis
```typescript
interface ChurnPrediction {
  customerId: string;
  churnProbability: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  riskFactors: ChurnRiskFactor[];
  recommendedActions: RetentionAction[];
  timeToChurn: number; // days
  interventionROI: number;
}

interface ChurnRiskFactor {
  factor: string;
  impact: number; // 0-1 scale
  description: string;
  trend: 'improving' | 'stable' | 'declining';
}

// Churn prediction and retention analyzer
class ChurnAnalyzer {
  async analyzeChurnRisk(customerId: string): Promise<ChurnPrediction> {
    const customerData = await this.getCustomerData(customerId);
    const features = this.extractChurnFeatures(customerData);
    
    const churnProbability = await this.predictChurn(features);
    const riskFactors = this.identifyRiskFactors(features, customerData);
    const timeToChurn = this.estimateTimeToChurn(churnProbability, features);
    
    return {
      customerId,
      churnProbability,
      riskLevel: this.categorizeRisk(churnProbability),
      riskFactors,
      recommendedActions: this.generateRetentionActions(riskFactors, churnProbability),
      timeToChurn,
      interventionROI: this.calculateInterventionROI(customerData, churnProbability)
    };
  }
  
  private extractChurnFeatures(customerData: CustomerData): ChurnFeatures {
    const now = new Date();
    const lastOrder = customerData.orders[customerData.orders.length - 1];
    const daysSinceLastOrder = (now.getTime() - lastOrder.date.getTime()) / (1000 * 60 * 60 * 24);
    
    return {
      daysSinceLastOrder,
      orderFrequency: this.calculateOrderFrequency(customerData.orders),
      orderValueTrend: this.calculateOrderValueTrend(customerData.orders),
      engagementTrend: this.calculateEngagementTrend(customerData.interactions),
      supportTickets: customerData.supportTickets.length,
      returnRate: this.calculateReturnRate(customerData.orders),
      loyaltyScore: this.calculateLoyaltyScore(customerData),
      seasonalityAdjustment: this.getSeasonalityAdjustment(now, customerData)
    };
  }
  
  private generateRetentionActions(riskFactors: ChurnRiskFactor[], churnProbability: number): RetentionAction[] {
    const actions: RetentionAction[] = [];
    
    if (riskFactors.some(rf => rf.factor === 'low_engagement')) {
      actions.push({
        type: 'engagement',
        priority: 'high',
        action: 'Send personalized product recommendations based on past purchases',
        expectedImpact: 0.15,
        cost: 5,
        timeframe: '1 week'
      });
    }
    
    if (riskFactors.some(rf => rf.factor === 'declining_order_value')) {
      actions.push({
        type: 'value',
        priority: 'medium',
        action: 'Offer bundle deals or volume discounts',
        expectedImpact: 0.12,
        cost: 10,
        timeframe: '2 weeks'
      });
    }
    
    if (churnProbability > 0.8) {
      actions.push({
        type: 'retention',
        priority: 'critical',
        action: 'Personal outreach with special offer or loyalty program enrollment',
        expectedImpact: 0.25,
        cost: 25,
        timeframe: '3 days'
      });
    }
    
    return actions.sort((a, b) => b.expectedImpact - a.expectedImpact);
  }
}
```

### Advanced Customer Segmentation
```sql
-- Advanced customer segmentation queries
WITH customer_metrics AS (
  SELECT 
    c.customer_id,
    c.first_order_date,
    c.last_order_date,
    COUNT(o.order_id) as total_orders,
    SUM(o.total_value) as total_spent,
    AVG(o.total_value) as avg_order_value,
    MAX(o.order_date) as last_order_date,
    EXTRACT(DAYS FROM NOW() - MAX(o.order_date)) as days_since_last_order,
    EXTRACT(DAYS FROM MAX(o.order_date) - c.first_order_date) as customer_lifespan_days,
    COUNT(DISTINCT EXTRACT(MONTH FROM o.order_date)) as active_months
  FROM customers c
  LEFT JOIN orders o ON c.customer_id = o.customer_id
  WHERE c.first_order_date >= NOW() - INTERVAL '2 years'
  GROUP BY c.customer_id, c.first_order_date, c.last_order_date
),
rfm_scores AS (
  SELECT 
    customer_id,
    total_orders,
    total_spent,
    days_since_last_order,
    -- Recency Score (1-5, where 5 is most recent)
    CASE 
      WHEN days_since_last_order <= 30 THEN 5
      WHEN days_since_last_order <= 60 THEN 4
      WHEN days_since_last_order <= 90 THEN 3
      WHEN days_since_last_order <= 180 THEN 2
      ELSE 1
    END as recency_score,
    -- Frequency Score (1-5, where 5 is most frequent)
    CASE 
      WHEN total_orders >= 10 THEN 5
      WHEN total_orders >= 6 THEN 4
      WHEN total_orders >= 4 THEN 3
      WHEN total_orders >= 2 THEN 2
      ELSE 1
    END as frequency_score,
    -- Monetary Score (1-5, where 5 is highest value)
    CASE 
      WHEN total_spent >= 1000 THEN 5
      WHEN total_spent >= 500 THEN 4
      WHEN total_spent >= 250 THEN 3
      WHEN total_spent >= 100 THEN 2
      ELSE 1
    END as monetary_score
  FROM customer_metrics
),
customer_segments AS (
  SELECT 
    customer_id,
    recency_score,
    frequency_score,
    monetary_score,
    CONCAT(recency_score, frequency_score, monetary_score) as rfm_string,
    CASE 
      WHEN recency_score >= 4 AND frequency_score >= 4 AND monetary_score >= 4 THEN 'Champions'
      WHEN recency_score >= 3 AND frequency_score >= 3 AND monetary_score >= 3 THEN 'Loyal Customers'
      WHEN recency_score >= 4 AND frequency_score <= 2 AND monetary_score >= 3 THEN 'Potential Loyalists'
      WHEN recency_score >= 4 AND frequency_score <= 2 AND monetary_score <= 2 THEN 'New Customers'
      WHEN recency_score >= 3 AND frequency_score <= 2 AND monetary_score <= 2 THEN 'Promising'
      WHEN recency_score <= 2 AND frequency_score >= 3 AND monetary_score >= 3 THEN 'Need Attention'
      WHEN recency_score <= 2 AND frequency_score >= 2 AND monetary_score >= 2 THEN 'About to Sleep'
      WHEN recency_score <= 2 AND frequency_score <= 2 AND monetary_score >= 3 THEN 'At Risk'
      WHEN recency_score <= 1 AND frequency_score <= 2 AND monetary_score <= 2 THEN 'Lost'
      ELSE 'Others'
    END as customer_segment,
    CASE 
      WHEN recency_score >= 4 AND frequency_score >= 4 AND monetary_score >= 4 THEN 'Maintain satisfaction with premium service and exclusive offers'
      WHEN recency_score >= 3 AND frequency_score >= 3 AND monetary_score >= 3 THEN 'Upsell and cross-sell opportunities'
      WHEN recency_score >= 4 AND frequency_score <= 2 AND monetary_score >= 3 THEN 'Create brand awareness and provide free trials'
      WHEN recency_score >= 4 AND frequency_score <= 2 AND monetary_score <= 2 THEN 'Focus on onboarding and early engagement'
      WHEN recency_score <= 2 AND frequency_score >= 3 AND monetary_score >= 3 THEN 'Reactivation campaigns with personalized offers'
      WHEN recency_score <= 1 AND frequency_score <= 2 AND monetary_score <= 2 THEN 'Win-back campaigns or let go'
      ELSE 'Monitor and nurture'
    END as recommended_strategy
  FROM rfm_scores
)
SELECT 
  customer_segment,
  COUNT(*) as customer_count,
  AVG(recency_score) as avg_recency,
  AVG(frequency_score) as avg_frequency,
  AVG(monetary_score) as avg_monetary,
  recommended_strategy
FROM customer_segments
GROUP BY customer_segment, recommended_strategy
ORDER BY customer_count DESC;
```

## Sub-Stories & Implementation Tasks

### Week 1: Attribution & Journey Mapping
**Sub-story 5.1: Multi-Touch Attribution Engine**
- [ ] Design attribution model framework
- [ ] Implement cross-device journey tracking
- [ ] Build touchpoint value analysis
- [ ] Create journey visualization interface
- [ ] Add attribution model comparison tools

**Sub-story 5.2: Customer Journey Mapping**
- [ ] Build comprehensive journey tracking
- [ ] Implement device and channel connection
- [ ] Create journey stage identification
- [ ] Add journey completion analysis
- [ ] Build journey optimization insights

### Week 2: Predictive Analytics
**Sub-story 5.3: CLV Prediction Model**
- [ ] Develop machine learning CLV model
- [ ] Implement feature engineering for CLV
- [ ] Build CLV confidence scoring
- [ ] Create CLV optimization recommendations
- [ ] Add CLV segment classification

**Sub-story 5.4: Churn Prediction & Prevention**
- [ ] Build churn prediction ML model
- [ ] Implement risk factor identification
- [ ] Create retention action recommendations
- [ ] Add intervention ROI calculations
- [ ] Build automated retention triggers

### Week 3: Advanced Segmentation
**Sub-story 5.5: Behavioral Segmentation**
- [ ] Implement RFM analysis framework
- [ ] Build dynamic segmentation engine
- [ ] Create behavioral pattern recognition
- [ ] Add predictive segment classification
- [ ] Implement segment migration tracking

**Sub-story 5.6: Value-Based Segmentation**
- [ ] Build customer value scoring
- [ ] Implement growth potential analysis
- [ ] Create lifecycle stage classification
- [ ] Add segment-specific strategies
- [ ] Build segment performance tracking

### Week 4: Optimization & Integration
**Sub-story 5.7: Journey Optimization Intelligence**
- [ ] Build touchpoint effectiveness analysis
- [ ] Implement bottleneck identification
- [ ] Create personalization recommendations
- [ ] Add cross-sell/upsell optimization
- [ ] Build journey completion optimization

**Sub-story 5.8: Dashboard & Automation**
- [ ] Create customer journey dashboards
- [ ] Build CLV and churn prediction interfaces
- [ ] Implement segmentation visualization
- [ ] Add automated recommendation delivery
- [ ] Create customer health monitoring

## Dependencies

### Data Requirements
- **Customer Data**: Complete purchase history and interaction records
- **Touchpoint Data**: All marketing and engagement touchpoints
- **Behavioral Data**: Website, app, and email interaction tracking
- **Support Data**: Customer service interactions and satisfaction scores
- **External Data**: Market and competitor benchmarking data

### Technical Dependencies
- **Phase 2A Foundation**: Enhanced data collection and real-time processing
- **Machine Learning Infrastructure**: TensorFlow.js or cloud ML services
- **Attribution Tracking**: Cross-device and cross-channel tracking
- **Automation Platform**: Triggered campaigns and interventions
- **Dashboard Integration**: Customer intelligence visualization

## Testing Requirements

### Model Accuracy Testing
- [ ] CLV prediction accuracy validation with historical data
- [ ] Churn prediction accuracy assessment over time
- [ ] Attribution model validation against known conversion paths
- [ ] Segmentation stability and business relevance testing

### Business Logic Testing
- [ ] Customer journey accuracy and completeness
- [ ] Recommendation relevance and actionability
- [ ] Retention strategy effectiveness measurement
- [ ] Cross-device tracking accuracy validation

### Performance Testing
- [ ] Real-time prediction performance for large customer bases
- [ ] Journey processing efficiency for high-volume data
- [ ] Dashboard responsiveness with complex customer data
- [ ] ML model inference speed optimization

## Stephen Bartlett Audit Questions Answered

### "Do we really know our customers and what they're worth to us?"
- **Answer**: Comprehensive customer profiling with accurate lifetime value predictions
- **Evidence**: ML-powered CLV modeling with 85%+ accuracy and detailed customer insights

### "Are we losing customers we could save with the right intervention?"
- **Answer**: Proactive churn prediction with specific retention strategies
- **Evidence**: 30-day advance churn warnings with targeted intervention recommendations

### "Are we treating all customers the same when we should be prioritizing high-value ones?"
- **Answer**: Advanced segmentation with value-based customer treatment strategies
- **Evidence**: Dynamic segmentation with specific strategies for each customer tier

### "What's the true value of each marketing channel across the entire customer lifecycle?"
- **Answer**: Multi-touch attribution showing complete customer journey value
- **Evidence**: Attribution modeling connecting first touch to lifetime value

## Success Metrics

### Business Impact
- 30% improvement in customer lifetime value through optimization
- 25% reduction in churn rate through predictive interventions
- 40% increase in customer retention campaign effectiveness
- 20% improvement in marketing attribution accuracy

### Technical Performance
- 85%+ accuracy in CLV predictions
- 80%+ accuracy in churn predictions (30-day window)
- <3 second response time for customer insights
- Support for 1M+ customer profiles with real-time updates

## User Experience Goals

### Customer Intelligence Dashboard
- **Customer 360 View**: Complete customer profile with journey, value, and risk
- **Predictive Insights**: CLV and churn predictions with confidence levels
- **Segmentation Overview**: Customer segments with performance and strategies
- **Journey Visualization**: Interactive customer journey mapping

### Actionable Intelligence
- Clear customer value rankings and prioritization
- Specific retention and growth recommendations
- Automated alerts for high-value at-risk customers
- ROI-focused intervention strategies

## Risk Mitigation

### Technical Risks
- **Model Accuracy**: Continuous validation and retraining with new data
- **Data Quality**: Comprehensive validation for customer and journey data
- **Privacy Compliance**: GDPR and CCPA compliant customer data handling
- **Scalability**: Optimized ML inference for large customer databases

### Business Risks
- **Prediction Reliance**: Balance automated insights with human judgment
- **Customer Privacy**: Transparent data usage and customer control
- **Intervention Fatigue**: Careful calibration of retention campaign frequency
- **Segment Validity**: Regular validation of segmentation business relevance

## Next Steps

1. **Customer Data Audit**: Assess current customer data quality and completeness
2. **ML Model Training**: Develop and train CLV and churn prediction models
3. **Attribution Setup**: Implement comprehensive journey tracking
4. **Segmentation Design**: Create business-relevant customer segments
5. **Dashboard Development**: Build customer intelligence interfaces

---

**Story Owner**: Customer Analytics Specialist  
**Technical Lead**: Data Scientist  
**Business Stakeholder**: Head of Customer Experience  
**Domain Expert**: Marketing Automation Manager  

*This customer journey intelligence module transforms basic customer tracking into sophisticated behavioral analysis that maximizes customer lifetime value and creates lasting customer relationships.*