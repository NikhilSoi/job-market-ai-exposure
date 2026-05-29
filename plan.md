# Plan: Multi-Region Job Market Exposure Visualizer

## Overview
Build an interactive treemap visualization similar to karpathy/jobs but for UK, GCC, and South Asia markets with country/region filtering. The tool uses the same research pedagogy: occupation data + LLM-powered AI exposure scoring (0-10) with an interactive treemap where area = employment, color = selected metric.

## Methodology (Same as Karpathy)
1. **Data Collection**: Research and compile occupation data for each country/region (employment numbers, median pay, education requirements, growth outlook)
2. **AI Exposure Scoring**: Use LLM-powered scoring with the same 0-10 rubric for Digital AI Exposure
3. **Visualization**: Interactive treemap with squarified layout, country/region filter, toggle layers
4. **Key Addition**: Country/region filter to compare UK, GCC (Saudi, UAE, Qatar, Kuwait, Oman, Bahrain), and South Asia (India, Pakistan, Bangladesh, Sri Lanka, Nepal)

## Stage 1: Deep Research - Data Collection (Parallel)
- **Research Agent 1**: UK labor market data (ONS SOC 2020, employment estimates, pay, education requirements, growth projections)
- **Research Agent 2**: GCC labor market data (Saudi GASTAT, UAE FCSA, Qatar PSA, nationalization programs, expat labor structure)
- **Research Agent 3**: South Asia labor market data (India NSO, Pakistan PBS, Bangladesh BBS, ILO data)
- **Research Agent 4**: AI Exposure scoring methodology refinement for regional context

## Stage 2: Data Synthesis & AI Exposure Scoring
- Build unified data model with country/region fields
- Apply LLM-powered AI exposure scoring using the same rubric
- Generate final data.json for the frontend

## Stage 3: Web Application Build (vibecoding-webapp-swarm)
- Build React webapp with interactive treemap
- Country/region filter functionality
- Layer toggle (Outlook, Median Pay, Education, AI Exposure)
- Statistics panel with cross-tabulations
- Responsive design

## Stage 4: Deploy
- Deploy to production

## Tech Stack
- React + TypeScript + Vite
- Canvas-based treemap (squarified layout)
- shadcn/ui components for filters and controls
- D3.js for any additional data visualization needs
