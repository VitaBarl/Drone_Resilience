globalThis.ATHENA_KB={
  "metadata": {
    "name": "ATHENA Knowledge Base",
    "version": "0.2",
    "description": "Structured ATHENA KB aligned with the final paper, including tensor model, evidence quality, case studies, framework mappings and decision traces."
  },
  "scoring": {
    "weights": {
      "w1_impact_gap": 0.45,
      "w3_level_gap": 0.2,
      "w2_control_residual": 0.35
    },
    "budget_B": 10,
    "max_availability_impact": "medium"
  },
  "countermeasures": [
    {
      "id": "CM-001",
      "name": "Cross-domain incident cell activation",
      "co_app": {
        "GV_OC": 0.9,
        "GV_RM": 0.8,
        "RS_CO": 0.9,
        "RS_AN": 0.7
      },
      "ca_def": {
        "cyber": 0.6,
        "land": 0.4,
        "sea": 0.4,
        "space": 0.4,
        "air": 0.4
      },
      "l_target": {
        "organization": 4,
        "intelligence": 3.5,
        "tool": 2.5
      },
      "i_target": {
        "cognitive": 0.7,
        "physical": 0.4,
        "virtual": 0.4
      },
      "time_to_effect": "hours",
      "availability_impact": "low",
      "human_approval": true,
      "cost": 2
    },
    {
      "id": "CM-002",
      "name": "CTI multi-source correlation and confidence scoring",
      "co_app": {
        "DE_CM": 0.9,
        "DE_AE": 0.9,
        "RS_AN": 0.7,
        "ID_AM": 0.6
      },
      "ca_def": {
        "cyber": 0.8,
        "land": 0.3,
        "sea": 0.2,
        "space": 0.5,
        "air": 0.2
      },
      "l_target": {
        "organization": 2.5,
        "intelligence": 4.5,
        "tool": 4
      },
      "i_target": {
        "cognitive": 0.5,
        "physical": 0.2,
        "virtual": 0.8
      },
      "time_to_effect": "hours",
      "availability_impact": "none",
      "human_approval": false,
      "cost": 3
    },
    {
      "id": "CM-003",
      "name": "Mission-aware segmentation and isolation",
      "co_app": {
        "PR_AC": 0.9,
        "PR_PT": 0.9,
        "RS_MI": 0.9,
        "ID_AM": 0.8
      },
      "ca_def": {
        "cyber": 0.9,
        "land": 0.5,
        "sea": 0.4,
        "space": 0.2,
        "air": 0.4
      },
      "l_target": {
        "organization": 3.5,
        "intelligence": 3,
        "tool": 4.5
      },
      "i_target": {
        "cognitive": 0.2,
        "physical": 0.7,
        "virtual": 0.9
      },
      "time_to_effect": "minutes",
      "availability_impact": "medium",
      "human_approval": true,
      "cost": 4
    },
    {
      "id": "CM-004",
      "name": "GNSS anomaly response and fallback navigation",
      "co_app": {
        "DE_AE": 0.8,
        "PR_PT": 0.8,
        "RS_MI": 0.8,
        "RS_CO": 0.6
      },
      "ca_def": {
        "cyber": 0.5,
        "land": 0.6,
        "sea": 0.5,
        "space": 0.9,
        "air": 0.6
      },
      "l_target": {
        "organization": 3.5,
        "intelligence": 4,
        "tool": 4
      },
      "i_target": {
        "cognitive": 0.4,
        "physical": 0.9,
        "virtual": 0.6
      },
      "time_to_effect": "hours",
      "availability_impact": "medium",
      "human_approval": true,
      "cost": 4
    },
    {
      "id": "CM-005",
      "name": "Disinformation containment and trusted communication",
      "co_app": {
        "RS_CO": 0.9,
        "GV_OC": 0.7,
        "DE_CM": 0.6
      },
      "ca_def": {
        "cyber": 0.5,
        "land": 0.3,
        "sea": 0.3,
        "space": 0.2,
        "air": 0.3
      },
      "l_target": {
        "organization": 4.5,
        "intelligence": 3.5,
        "tool": 2.5
      },
      "i_target": {
        "cognitive": 0.95,
        "physical": 0.2,
        "virtual": 0.2
      },
      "time_to_effect": "hours",
      "availability_impact": "none",
      "human_approval": true,
      "cost": 2
    },
    {
      "id": "CM-006",
      "name": "Adaptive access hardening",
      "co_app": {
        "PR_AC": 1,
        "PR_DS": 0.5,
        "DE_CM": 0.5
      },
      "ca_def": {
        "cyber": 0.9,
        "land": 0,
        "sea": 0,
        "space": 0,
        "air": 0
      },
      "l_target": {
        "organization": 3,
        "intelligence": 3,
        "tool": 4
      },
      "i_target": {
        "cognitive": 0.1,
        "physical": 0.2,
        "virtual": 0.85
      },
      "time_to_effect": "minutes",
      "availability_impact": "low",
      "human_approval": false,
      "cost": 2
    },
    {
      "id": "CM-007",
      "name": "Cyber deception and decoy telemetry",
      "co_app": {
        "DE_AE": 0.8,
        "DE_CM": 0.8,
        "PR_PT": 0.5
      },
      "ca_def": {
        "cyber": 0.8,
        "land": 0,
        "sea": 0,
        "space": 0,
        "air": 0
      },
      "l_target": {
        "organization": 2.5,
        "intelligence": 4,
        "tool": 4
      },
      "i_target": {
        "cognitive": 0.4,
        "physical": 0.1,
        "virtual": 0.7
      },
      "time_to_effect": "days",
      "availability_impact": "none",
      "human_approval": true,
      "cost": 3
    },
    {
      "id": "CM-008",
      "name": "Resilient recovery and service prioritization",
      "co_app": {
        "RC_RP": 0.9,
        "RS_CO": 0.8,
        "RS_MI": 0.7,
        "PR_DS": 0.7
      },
      "ca_def": {
        "cyber": 0.7,
        "land": 0.4,
        "sea": 0.4,
        "space": 0.4,
        "air": 0.4
      },
      "l_target": {
        "organization": 4,
        "intelligence": 3,
        "tool": 4
      },
      "i_target": {
        "cognitive": 0.5,
        "physical": 0.7,
        "virtual": 0.8
      },
      "time_to_effect": "hours",
      "availability_impact": "low",
      "human_approval": true,
      "cost": 4
    }
  ]
};
