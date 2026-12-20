-- Current projects from src/projects/section/<slug>/{ko,en,jp}.mdx.
-- Bodies are dollar-quoted ($mdx$ ... $mdx$) so the MDX is stored verbatim.
-- Rows are inserted in the order the page showed them, which breaks ties
-- between projects with the same start month (ordered by start_month desc, id).
insert into public.project (
  slug,
  title_ko, title_en, title_jp,
  description_ko, description_en, description_jp,
  tags_ko, tags_en, tags_jp,
  body_ko, body_en, body_jp,
  link, start_month, end_month
) values
(
  'Qgeine',
  'QGenie 🧞‍♂️', 'QGenie 🧞‍♂️', 'QGenie 🧞‍♂️',
  'AI 기반 SQL 챗봇을 위한 크로스 플랫폼 데스크탑 앱',
  'Cross-platform desktop app for AI-powered SQL chatbot',
  'AI ベースの SQL チャットボットのクロスプラットフォームデスクトップアプリ',
  'Desktop APP, Electron, React, TypeScript, LLM', 'Desktop APP, Electron, React, TypeScript, LLM', 'Desktop APP, Electron, React, TypeScript, LLM',
  $mdx$
![](https://avatars.githubusercontent.com/u/218479382?s=400&u=6649db7fb890e5db2d1d47ae61c018788b684ef6&v=4)

### 주요 기능

- **자연어 기반 SQL 질의**  
  - SQL을 몰라도 자연어 입력만으로 데이터 조회 가능  
  - 비개발자도 쉽게 데이터 검색 및 분석 수행  

- **ERD 및 테이블 시각화**  
  - 데이터베이스 테이블 구조를 ERD 형태로 자동 생성  
  - 테이블 속성(컬럼명, 타입, 제약조건 등) 시각화 제공  

- **데이터 조회 편의성 강화**  
  - 자주 쓰는 쿼리 자동 저장 및 재사용  
  - 조회 결과를 CSV/Excel로 바로 다운로드  

- **업무 효율화**  
  - 반복적 쿼리 작성·실행 과정을 자동화  
  - 분석 및 운영 업무 시간 절약  

- **안전한 쿼리 실행**  
  - 위험 쿼리 검증을 통한 안정적 데이터 접근  
  - 실행 전 결과 예측·확인으로 오류 최소화

### 기술 스택

- **프레임워크**: Electron, Vite  
- **프론트엔드**: React, TypeScript, Tailwind CSS, Shadcn/UI  
- **빌드 및 배포**: Electron Builder, GitHub Actions, GitHub Release  
- **테스트**: Vitest, React Testing Library

### 역할

- **프론트엔드 담당**  
  - Electron + Vite 기반 데스크탑 앱 개발  
  - **ERD 및 테이블 속성 시각화 기능 개발**  
  - DB 연결 마법사 및 JDBC 드라이버 자동화 구현

### 프로젝트 기대 효과

- SQL 지식이 없어도 데이터를 빠르게 조회 → **데이터 접근성 향상**  
- ERD와 컬럼 속성 시각화를 통해 → **데이터 구조 이해도 향상**  
- 반복 작업을 줄이고 자동화를 통해 → **업무 효율성 증가**  
- 쿼리 검증 및 안전 장치로 → **데이터 오류 및 리스크 최소화**  
- 하나의 앱으로 Windows, macOS 지원 → **사용자 편의성 강화**

### 성과 (Achievement)

- **기획부터 개발·배포까지 단독 수행**하며 완성도 높은 데스크탑 앱 구현  
- JDBC 드라이버 자동 설치 및 검증 기능으로 **사용자 설치 편의성 향상**  
- ERD 및 테이블 속성 시각화를 통해 **데이터 구조 가시성 제공**  
- GitHub Actions 기반 자동 배포 파이프라인 구축으로 **배포 효율 극대화**$mdx$,
  $mdx$
![](https://avatars.githubusercontent.com/u/218479382?s=400&u=6649db7fb890e5db2d1d47ae61c018788b684ef6&v=4)

### Key Features

- **Natural Language SQL Query**

  - Query data using natural language without SQL knowledge
  - Enables non-developers to easily search and analyze data

- **ERD and Table Visualization**

  - Automatically generates ERDs from database structures
  - Visualizes table attributes (column names, types, constraints, etc.)

- **Enhanced Data Query Convenience**

  - Auto-save and reuse frequently used queries
  - Export query results directly to CSV/Excel

- **Work Efficiency**

  - Automates repetitive query writing and execution
  - Saves time in analysis and operations

- **Safe Query Execution**
  - Validates risky queries for safe access
  - Predicts and previews results to minimize errors

### Tech Stack

- **Framework**: Electron, Vite
- **Frontend**: React, TypeScript, Tailwind CSS, Shadcn/UI
- **Build & Deployment**: Electron Builder, GitHub Actions, GitHub Release
- **Testing**: Vitest, React Testing Library

### Role

- **Frontend Developer**
  - Built desktop app with Electron + Vite
- **Developed ERD and table attribute visualization features**
  - Implemented DB connection wizard and JDBC driver automation

### Expected Impact

- Easy data access without SQL knowledge → **Improved data accessibility**
- Visualizing ERD and column attributes → **Better data structure understanding**
- Reduced repetitive tasks through automation → **Increased efficiency**
- Safe query execution with validations → **Reduced errors and risks**
- Cross-platform support for Windows and macOS → **Enhanced user convenience**

### Achievements

- **Independently handled planning, development, and deployment** to deliver a high-quality desktop app
- Added JDBC driver auto-installation and verification for **better user installation experience**
- Improved **data visibility** with ERD and table attribute visualization
- Built automated deployment pipeline with GitHub Actions for **maximum release efficiency**
$mdx$,
  $mdx$
![](https://avatars.githubusercontent.com/u/218479382?s=400&u=6649db7fb890e5db2d1d47ae61c018788b684ef6&v=4)

### 主な機能

- **自然言語による SQL クエリ**

  - SQL を知らなくても自然言語でデータを検索可能
  - 非エンジニアでも簡単にデータ検索や分析が可能

- **ERD およびテーブルの可視化**

  - データベース構造から ERD を自動生成
  - テーブル属性（カラム名、型、制約など）を可視化

- **データ検索の利便性向上**

  - よく使うクエリを自動保存・再利用可能
  - クエリ結果を CSV/Excel に直接エクスポート

- **業務効率化**

  - 繰り返しのクエリ作成・実行を自動化
  - 分析や運用業務の時間を削減

- **安全なクエリ実行**
  - 危険なクエリを検証し安全なデータアクセスを実現
  - 実行前に結果を予測・確認しエラーを最小化

### 技術スタック

- **フレームワーク**: Electron, Vite
- **フロントエンド**: React, TypeScript, Tailwind CSS, Shadcn/UI
- **ビルド・デプロイ**: Electron Builder, GitHub Actions, GitHub Release
- **テスト**: Vitest, React Testing Library

### 役割

- **フロントエンド担当**
  - Electron + Vite によるデスクトップアプリ開発
- **ERD およびテーブル属性の可視化機能を開発**
  - DB 接続ウィザードおよび JDBC ドライバー自動化を実装

### プロジェクト期待効果

- SQL 知識がなくても迅速にデータ検索 → **データアクセス性の向上**
- ERD とカラム属性の可視化 → **データ構造理解の向上**
- 自動化による繰り返し作業削減 → **業務効率の向上**
- クエリ検証と安全装置により → **データエラーとリスクを最小化**
- Windows・macOS 両対応 → **ユーザー利便性の向上**

### 成果

- **企画から開発・デプロイまで単独で実施**し、高品質なデスクトップアプリを完成
- JDBC ドライバー自動インストール・検証機能により **ユーザーの利便性向上**
- ERD とテーブル属性の可視化で **データ構造の可視性を提供**
- GitHub Actions を用いた自動デプロイパイプライン構築で **リリース効率を最大化**
$mdx$,
  null, '2025-06', '2025-08'
),
(
  'drill',
  '드릴 (DRILL)', 'DRILL', 'ドリル (DRILL)',
  'AI 기반 취업 준비 통합 지원 서비스',
  'AI-powered integrated job preparation support service',
  'AIベースの就職準備統合サポートサービス',
  'iOS APP, Swift, FastAPI, AI', 'iOS APP, Swift, FastAPI, AI', 'iOS APP, Swift, FastAPI, AI',
  $mdx$
![](https://github.com/user-attachments/assets/92203481-62ad-4f50-8a36-a30fc01bc543)

### 주요 기능

- **실시간 채용 정보 제공**  
  - 고용24 API를 활용해 최신 채용 공고를 실시간으로 표시  
  - 관심 기업 저장 및 트렌드 확인 가능  

- **기업 분석 & 자기소개서 첨삭 지원**  
  - 기업 IR 자료를 분석하여 자금 흐름, 최신 동향 제공  
  - 분석 결과를 바탕으로 자기소개서 작성 및 첨삭 가능  

- **AI 모의 면접**  
  - 기업 분석 및 자기소개서 내용을 기반으로 실제 같은 모의 면접 진행  
  - 면접 종료 후 점수 평가 및 피드백 제공  

- **통합 취업 준비 지원**  
  - 채용 정보 검색, 기업 분석, 자기소개서 작성, AI 모의 면접까지 하나의 iOS 앱에서 원스톱으로 경험

### 기술 스택

- **앱 플랫폼**: iOS (Swift)  
- **AI/LLM**: AI 기반 분석 및 면접 시뮬레이션  
- **API 연동**: 고용24 API (채용 정보 연동)  
- **인프라**: 클라우드 기반 서비스 운영

### 역할

- **프로젝트 기획 및 개발**  
  - 프로젝트 일정 및 팀원 역할 관리  
  - Swift 기반 iOS 앱 화면 및 기능 구현  
- **AI 서비스 기획/연동**  
  - 기업 분석 및 면접 기능에 AI 모델 적용  
  - 채용 정보 API 및 AI 모의 면접 로직 설계

### 프로젝트 기대 효과

- 구직자가 방대한 채용 준비 과정을 **원스톱으로 경험**하며 준비 효율성을 극대화  
- 기업 분석 및 자기소개서 첨삭을 통해 **맞춤형 취업 준비 지원**  
- AI 모의 면접과 실시간 피드백 제공으로 **실전 대비 효과 강화**  
- 복잡한 취업 준비 절차를 통합 관리하여 **사용자 편의성 향상**$mdx$,
  $mdx$
![](https://github.com/user-attachments/assets/92203481-62ad-4f50-8a36-a30fc01bc543)

### Key Features

- **Real-time Job Listings**

  - Display the latest job postings using the Employment24 API
  - Save favorite companies and track trends

- **Company Analysis & Resume Review Support**

  - Analyze company IR materials to provide funding flow and latest trends
  - Write and revise resumes based on analysis results

- **AI Mock Interviews**

  - Conduct realistic mock interviews based on company analysis and resume content
  - Provide scores and feedback after the interview

- **Integrated Job Preparation**
  - Search job postings, analyze companies, write resumes, and take AI mock interviews all in one iOS app

### Tech Stack

- **Platform**: iOS (Swift)
- **AI/LLM**: AI-based analysis and interview simulation
- **API Integration**: Employment24 API (job listings)
- **Infrastructure**: Cloud-based service operation

### Role

- **Project Planning & Development**
  - Manage project schedule and team roles
  - Implement iOS app screens and functionalities using Swift
- **AI Service Planning & Integration**
  - Apply AI models for company analysis and interview features
  - Design job API integration and AI mock interview logic

### Expected Impact

- Enable job seekers to **experience the entire job preparation process in one place**, maximizing preparation efficiency
- Provide **personalized support** through company analysis and resume review
- Enhance **real-world readiness** with AI mock interviews and real-time feedback
- Improve **user convenience** by integrating complex job preparation steps
$mdx$,
  $mdx$
![](https://github.com/user-attachments/assets/92203481-62ad-4f50-8a36-a30fc01bc543)

### 主な機能

- **リアルタイム採用情報提供**

  - Employment24 APIを活用して最新の求人情報を表示
  - 興味のある企業を保存し、トレンドを確認可能

- **企業分析 & 履歴書添削支援**

  - 企業IR資料を分析して資金の流れや最新動向を提供
  - 分析結果に基づき履歴書作成・添削可能

- **AI模擬面接**

  - 企業分析と履歴書内容に基づいたリアルな模擬面接を実施
  - 面接後に評価点とフィードバックを提供

- **統合就職準備サポート**
  - 求人検索、企業分析、履歴書作成、AI模擬面接までを1つのiOSアプリで体験

### 技術スタック

- **アプリプラットフォーム**: iOS (Swift)
- **AI/LLM**: AIベースの分析・面接シミュレーション
- **API連携**: Employment24 API (求人情報連携)
- **インフラ**: クラウドベースサービス運用

### 役割

- **プロジェクト企画・開発**
  - プロジェクトスケジュールとチームメンバーの役割管理
  - SwiftベースのiOSアプリ画面・機能実装
- **AIサービス企画・連携**
  - 企業分析・面接機能へのAIモデル適用
  - 採用情報APIとAI模擬面接ロジック設計

### プロジェクト期待効果

- 求職者が**一つのアプリで就職準備全体を体験**し、準備効率を最大化
- 企業分析・履歴書添削による**個別最適化された就職準備支援**
- AI模擬面接とリアルタイムフィードバックにより**実戦対策効果を向上**
- 複雑な就職準備手順を統合管理し、**ユーザー利便性を向上**
$mdx$,
  'https://github.com/job-drill', '2025-05', '2025-06'
),
(
  'mashlebugi',
  'HSU 시간표 마슐사 ✨', 'HSU Timetable Mashle ✨', 'HSU 時間割 マッシュル ✨',
  '한성대학교 종합정보시스템 시간표 및 수업계획서 조회 페이지 UI 개선 Chrome 확장 프로그램',
  'Chrome extension improving the timetable and syllabus pages of Hansung University Integrated Information System',
  '韓城大学総合情報システムの時間割・授業計画書ページを改善する Chrome 拡張機能',
  'Chrome Extension, HSU, Timetable, UX Improvement', 'Chrome Extension, HSU, Timetable, UX Improvement', 'Chrome Extension, HSU, Timetable, UX 改善',
  $mdx$
![](https://github.com/user-attachments/assets/cdce3ca7-22e7-4eff-9c72-170d74e0b7af)

### 주요 기능

- **UI 개선 및 가독성 향상**  
  - 기존 복잡하고 직관적이지 않은 표 형식을 개선하여 한눈에 정보를 파악 가능  
  - 시간표 및 수강 잔여 인원 정보를 직관적이고 보기 쉽게 제공  

- **빠른 접근성**  
  - 주요 정보를 강조하여 사용자가 필요한 데이터 빠르게 확인 가능  

- **편리한 사용 경험**  
  - 직관적인 디자인 적용으로 수강 신청 및 시간표 조회가 더욱 용이

### 기술 스택

- **프레임워크**: React  
- **프론트엔드**: TypeScript, Vite, Tailwind CSS  
- **데이터 저장**: Browser Local Storage

### 역할

- **프로젝트 기획 및 개발**  
  - 확장 프로그램 기획 및 UI/UX 설계  
  - 한성대학교 종합정보시스템 페이지 DOM 파싱 및 UI 개선  
  - 브라우저 확장 기능 구현 및 데이터 로컬 저장  
  - 사용자 편의성을 위한 직관적 디자인 적용$mdx$,
  $mdx$
![](https://github.com/user-attachments/assets/cdce3ca7-22e7-4eff-9c72-170d74e0b7af)

### Key Features

- **UI Improvement & Readability**

  - Simplified complex and unintuitive table format for easier information access
  - Provides timetable and remaining seat information in a clear and intuitive way

- **Quick Accessibility**

  - Highlights important data for faster access to necessary information

- **Convenient User Experience**
  - Intuitive design makes course registration and timetable checking easier

### Tech Stack

- **Framework**: React
- **Frontend**: TypeScript, Vite, Tailwind CSS
- **Data Storage**: Browser Local Storage

### Role

- **Project Planning & Development**
  - Designed and developed the Chrome extension
  - Parsed Hansung University Integrated Information System DOM and improved UI
  - Implemented browser extension features and local data storage
  - Applied intuitive design for enhanced usability
$mdx$,
  $mdx$
![](https://github.com/user-attachments/assets/cdce3ca7-22e7-4eff-9c72-170d74e0b7af)

### 主な機能

- **UI 改善と可読性向上**

  - 従来の複雑で直感的ではない表形式を改善し、一目で情報を把握可能に
  - 時間割や履修残席数を分かりやすく提供

- **迅速なアクセス性**

  - 重要な情報を強調し、必要なデータを素早く確認可能

- **便利なユーザー体験**
  - 直感的なデザインにより、履修登録や時間割の確認がより容易に

### 技術スタック

- **フレームワーク**: React
- **フロントエンド**: TypeScript, Vite, Tailwind CSS
- **データ保存**: Browser Local Storage

### 役割

- **プロジェクト企画・開発**
  - 拡張機能の企画および UI/UX 設計
  - 韓城大学総合情報システムの DOM パースと UI 改善
  - ブラウザ拡張機能の実装およびローカルデータ保存
  - ユーザー利便性向上のための直感的デザインを適用
$mdx$,
  'https://chromewebstore.google.com/detail/hsu-%EC%8B%9C%EA%B0%84%ED%91%9C-%EB%A7%88%EC%8A%90%EC%82%AC-%E2%9C%A8/nhjcilncjapkmohdhhdaikgdhjmlhngf', '2025-02', null
),
(
  'dotbugi',
  'HSU 돋부기 🔎', 'HSU Dotbugi 🔎', 'HSU ドットブギ 🔎',
  '한성대학교 LMS 강의, 과제, 퀴즈 정보를 통합 관리하는 브라우저 확장 프로그램',
  'Browser extension to manage Hansung University LMS lectures, assignments, and quizzes in one place',
  '韓成大学LMSの講義、課題、クイズ情報を統合管理するブラウザ拡張機能',
  'Chrome Extension, LMS, Google Calendar', 'Chrome Extension, LMS, Google Calendar', 'Chrome Extension, LMS, Google Calendar',
  $mdx$
![](https://github.com/user-attachments/assets/879f1d30-d720-43db-839a-e3869d060fda)

### 주요 기능

- **통합 강의/과제/퀴즈 정보 제공**  
  - 강의명, 일정, 교수 정보 등 강의 관련 데이터 한눈에 확인  
  - 과제 제목, 제출 기한, 요구 사항 등 과제 정보 통합 제공  
  - 퀴즈 제목, 진행 일정, 문제/답안 정보 조회 가능  
  - 출석 및 제출 상태 실시간 확인 가능  

- **제출 마감 알림 기능**  
  - 과제 및 퀴즈 제출 마감 임박 시 실시간 알림  
  - 중요한 일정 및 제출 기한을 놓치지 않도록 지원  

- **구글 캘린더 연동**  
  - 강의, 과제, 퀴즈 일정을 구글 캘린더와 동기화  
  - 인증 정보 안전 저장 및 일정 관리 자동화  

- **데이터 안전 관리**  
  - 수집된 데이터는 로컬 저장소에만 보관  
  - 외부 서버 전송 없이 개인정보 보호  
  - 최소한의 정보만 수집하며 보안 강화  

### 기술 스택

- **프레임워크**: React  
- **프론트엔드**: TypeScript, Vite, Tailwind CSS  
- **데이터 저장**: Browser Local Storage  
- **캘린더 연동**: Google Calendar API  
- **빌드 및 배포**: CI/CD 자동 릴리즈 및 자동 버저닝  

### 역할

- **프로젝트 기획 및 개발**  
  - 확장 프로그램 기획 및 아키텍처 설계  
  - 한성대학교 LMS 웹페이지 정보 수집 및 파싱  
  - 과제/퀴즈 마감 알림 기능 개발  
  - CI/CD 기반 자동 빌드, 릴리즈 및 버전 관리 구현$mdx$,
  $mdx$
![](https://github.com/user-attachments/assets/879f1d30-d720-43db-839a-e3869d060fda)

### Key Features

- **Integrated Lecture/Assignment/Quiz Info**

  - Quickly check lecture name, schedule, and professor information
  - View assignment title, due date, and requirements in one place
  - Access quiz title, schedule, and question/answer details
  - Real-time tracking of attendance and submission status

- **Deadline Notifications**

  - Receive real-time alerts for upcoming assignment and quiz deadlines
  - Never miss important dates or submission schedules

- **Google Calendar Integration**

  - Sync lecture, assignment, and quiz schedules with Google Calendar
  - Secure storage of authentication info and automated schedule management

- **Data Security Management**
  - All data stored locally only
  - Protects personal information with no external server transmission
  - Minimal data collection and enhanced security

### Tech Stack

- **Framework**: React
- **Frontend**: TypeScript, Vite, Tailwind CSS
- **Data Storage**: Browser Local Storage
- **Calendar Integration**: Google Calendar API
- **Build & Deployment**: CI/CD with automated release and versioning

### Role

- **Project Planning & Development**
  - Extension planning and architecture design
  - LMS data scraping and parsing for Hansung University website
  - Assignment/quiz deadline notification feature development
  - CI/CD-based automated build, release, and version management
$mdx$,
  $mdx$
![](https://github.com/user-attachments/assets/879f1d30-d720-43db-839a-e3869d060fda)

### 主な機能

- **講義・課題・クイズ情報の統合提供**

  - 講義名、スケジュール、教授情報の一括確認
  - 課題タイトル、提出期限、要件などを統合表示
  - クイズのタイトル、進行スケジュール、問題/回答情報を確認可能
  - 出席や提出状況のリアルタイム確認

- **提出期限通知機能**

  - 課題やクイズの締め切り直前にリアルタイム通知
  - 重要な予定や提出期限を見逃さないよう支援

- **Googleカレンダー連携**

  - 講義、課題、クイズのスケジュールをGoogleカレンダーと同期
  - 認証情報を安全に保存し、スケジュール管理を自動化

- **データ安全管理**
  - 収集データはローカルストレージのみで保存
  - 外部サーバーへの送信なしで個人情報を保護
  - 最小限の情報収集とセキュリティ強化

### 技術スタック

- **フレームワーク**: React
- **フロントエンド**: TypeScript, Vite, Tailwind CSS
- **データ保存**: ブラウザローカルストレージ
- **カレンダー連携**: Google Calendar API
- **ビルド・デプロイ**: CI/CDで自動リリースとバージョン管理

### 役割

- **プロジェクト企画・開発**
  - 拡張機能の企画とアーキテクチャ設計
  - 韓成大学LMSウェブページからの情報収集・パース
  - 課題・クイズ締め切り通知機能の開発
  - CI/CDを用いた自動ビルド・リリース・バージョン管理
$mdx$,
  'https://chromewebstore.google.com/detail/hsu-%EB%8F%8B%EB%B6%80%EA%B8%B0-%F0%9F%94%8E/fbhdnbombekihdhjcfiimiibfmikghch', '2025-02', null
),
(
  'paletter',
  'Pa·Letter 🎨', 'Pa·Letter 🎨', 'パ・レター 🎨',
  'AI 기반 챗봇 문자 전송 및 이미지 생성·편집 서비스',
  'AI-based chatbot messaging and image generation/editing service',
  'AI搭載チャットボットによるメッセージ送信・画像生成・編集サービス',
  'Next.js, Spring, RAG, Image Generation', 'Next.js, Spring, RAG, Image Generation', 'Next.js, Spring, RAG, 画像生成',
  $mdx$
![](https://github.com/user-attachments/assets/3d339fbb-6750-42b9-9e03-649c5c35ccfa)

### 주요 기능

- 챗봇 기반 문자 발송 서비스
- 문자 내용과 어울리는 AI 이미지 자동 생성
- LLM을 활용한 문자 생성, 주요 문장 추출, 이미지 프롬프트 추천
- 이미지 편집 기능 (그리기, 도형 추가, 텍스트 삭제, AI 보정)
- FAQ 챗봇을 통한 실시간 질의응답
- 문자 내역·사용량 조회, 주소록 및 예약 문자 관리

### 기술 스택 (프론트엔드)

- **프레임워크**: Next.js
- **UI/UX**: Tailwind CSS, 이미지 편집 라이브러리

### 기술 스택 (백엔드)

- **프레임워크**: Spring Framework
- **DB**: MariaDB
- **AI/LLM**: Flux 1.0, OpenAI LLM, **RAG (Retrieval-Augmented Generation)** 기반 FAQ 챗봇
- **인프라**: 서버 및 클라우드 환경 배포

### 역할

- **프로젝트 관리**
  - 프로젝트 일정 수립 및 관리
  - 팀원별 업무 분배 및 진행 상황 모니터링
- **프론트엔드 개발**
  - Next.js 기반 화면 구현 (FAQ, 문자 전송, 문자 내역 조회, 이미지 편집 등)
- **백엔드 개발**
  - Spring Framework 기반 API 설계 및 서버 로직 개발
  - 문자 발송, 이미지 생성/편집, FAQ 챗봇 기능 서버 연동
- **AI 모델 파인튜닝**
  - 이미지 생성·편집 모델 파인튜닝
  - 응답 정확도 개선 및 도메인 특화 지식 반영

### 프로젝트 기대 효과

- 문자와 이미지를 결합하여 메시지 전달력 강화
- LLM과 RAG 기반 지식 검색으로 정확한 정보 제공 및 사용자 만족도 향상
- FAQ 챗봇을 통한 24/7 실시간 응대 가능
- 이미지 생성·편집 자동화를 통한 사용자 맞춤형 메시지 제작 지원
- 프로젝트 관리 및 협업 경험을 통한 리더십과 문제 해결 능력 강화

### 성과

- **기업 사내 문제 해결형 캡스톤 프로젝트 우승**
- 실제 기업 요구사항 기반 서비스 기획·개발 → 실무 적용 가능성 검증
- PM 및 풀스택 개발자로 참여, 기술적 기여와 프로젝트 리더십 입증
$mdx$,
  $mdx$
![](https://github.com/user-attachments/assets/3d339fbb-6750-42b9-9e03-649c5c35ccfa)

### Key Features

- Chatbot-based text messaging service
- Automatic AI image generation matching the message content
- LLM-powered text generation, key sentence extraction, and image prompt suggestions
- Image editing functions (drawing, adding shapes, text removal, AI correction)
- Real-time Q&A through FAQ chatbot
- Message history/usage tracking, address book, and scheduled messaging

### Tech Stack (Frontend)

- **Framework**: Next.js
- **UI/UX**: Tailwind CSS, image editing libraries

### Tech Stack (Backend)

- **Framework**: Spring Framework
- **DB**: MariaDB
- **AI/LLM**: Flux 1.0, OpenAI LLM, **RAG (Retrieval-Augmented Generation)** based FAQ chatbot
- **Infrastructure**: Cloud deployment and server management

### Role

- **Project Management**
  - Planned and managed project timeline
  - Assigned tasks and monitored team progress
- **Frontend Development**
  - Implemented UI with Next.js (FAQ, messaging, history, image editing)
- **Backend Development**
  - Designed APIs and server logic with Spring Framework
  - Integrated messaging, image generation/editing, and FAQ chatbot
- **AI Model Fine-tuning**
  - Fine-tuned image generation/editing models
  - Improved accuracy and applied domain-specific knowledge

### Expected Impact

- Strengthened message delivery by combining text and images
- Enhanced accuracy and satisfaction with LLM + RAG knowledge retrieval
- Provided 24/7 support through FAQ chatbot
- Enabled personalized messaging via automated image generation/editing
- Gained leadership and problem-solving skills through project management and collaboration

### Achievements

- **Winner of Corporate Problem-Solving Capstone Project**
- Validated business applicability through real-company requirements
- Contributed as PM and full-stack developer, demonstrating technical expertise and leadership
$mdx$,
  $mdx$
![](https://github.com/user-attachments/assets/3d339fbb-6750-42b9-9e03-649c5c35ccfa)

### 主な機能

- チャットボットによるメッセージ送信サービス
- メッセージ内容に合わせたAI画像の自動生成
- LLMを活用したメッセージ生成・重要文抽出・画像プロンプト提案
- 画像編集機能（描画、図形追加、テキスト削除、AI補正）
- FAQチャットボットによるリアルタイムQ&A
- メッセージ履歴・使用量の確認、アドレス帳・予約送信管理

### 技術スタック (フロントエンド)

- **フレームワーク**: Next.js
- **UI/UX**: Tailwind CSS、画像編集ライブラリ

### 技術スタック (バックエンド)

- **フレームワーク**: Spring Framework
- **DB**: MariaDB
- **AI/LLM**: Flux 1.0, OpenAI LLM、**RAG (検索拡張生成)** ベースのFAQチャットボット
- **インフラ**: サーバーおよびクラウド環境へのデプロイ

### 役割

- **プロジェクト管理**
  - プロジェクトスケジュールの立案と管理
  - メンバーごとのタスク割り当てと進捗モニタリング
- **フロントエンド開発**
  - Next.jsを用いた画面実装（FAQ、メッセージ送信、履歴、画像編集など）
- **バックエンド開発**
  - Spring Frameworkを用いたAPI設計・サーバーロジック開発
  - メッセージ送信、画像生成・編集、FAQチャットボットの連携
- **AIモデルのファインチューニング**
  - 画像生成・編集モデルのファインチューニング
  - 応答精度向上およびドメイン知識の適用

### 期待される効果

- メッセージと画像を組み合わせて伝達力を強化
- LLM + RAGによる知識検索で正確な情報提供と満足度向上
- FAQチャットボットによる24時間対応
- 画像生成・編集の自動化によるパーソナライズメッセージの実現
- プロジェクト管理と協業を通じたリーダーシップと問題解決能力の向上

### 成果

- **企業内課題解決型キャップストーンプロジェクト 優勝**
- 実際の企業要件に基づくサービス企画・開発 → 実務適用可能性を検証
- PM兼フルスタックエンジニアとして参加し、技術的貢献とリーダーシップを証明
$mdx$,
  'https://github.com/Daou-FiveGuys', '2024-09', '2024-12'
),
(
  'haru',
  '일본어 단어 학습: 하루(春) 🌸', 'Japanese Word Learning: HARU (春) 🌸', '日本語単語学習: 春 (HARU) 🌸',
  '점진적 학습이 가능한 JLPT 단어 학습 어플리케이션',
  'JLPT vocabulary learning application with progressive learning features',
  '段階的学習が可能なJLPT単語学習アプリケーション',
  'Android APP, JAVA, JLPT', 'Android APP, JAVA, JLPT', 'Android APP, JAVA, JLPT',
  $mdx$
![](https://github.com/6-keem/HARU/assets/113224939/32db8db9-d7e7-40cd-9875-7bc0fab8625f)

### 주요 기능

- JLPT 레벨(N1~N5)별 단계적 단어 학습
- 카드 학습 (앞면: 한자 / 뒷면: 품사, 뜻, 예문, 원어민 TTS 발음)
- 4지선다 시험 기능 및 결과 리포트
- 북마크 단어 관리 및 재학습
- 대시보드 그래프(진도율, 정답률, 출석 현황)
- 학습 스트릭(연속 학습 기록) 시각화

### 기술 스택 (프론트엔드)

- **언어**: Java (Android)
- **프레임워크/도구**: Android Studio
- **라이브러리 및 API**: Retrofit2, Room, Google Mobile Service (GMS), Text-to-Speech, MPAndroidChart

### 기술 스택 (백엔드/ETL)

- **언어**: Python
- **라이브러리**: Selenium (단어 데이터 수집 자동화)

### 역할

#### **앱 전체 UI/UX 설계 및 구현**

- 카드 학습, 시험, 대시보드 화면 개발
- 색상 기반 출석/스트릭 시각화 적용

#### **TTS 기능 연동**

- Google TTS API를 활용해 원어민 발음 제공

#### **데이터 관리**

- Room DB를 활용한 단어/학습 결과 저장 및 로컬 관리

#### **데이터 수집 자동화**

- Python + Selenium으로 JLPT 단어/예문 데이터 크롤링 및 정제

### 프로젝트 기대 효과

- 단계별 학습을 통해 한자 단어에 점진적으로 익숙해짐
- 예문 기반 학습으로 단어 사용 맥락 파악 가능
- 원어민 발음을 통한 정확한 발음 학습
- 북마크와 통계를 통한 반복 학습 및 성취감 확보
$mdx$,
  $mdx$
![](https://github.com/6-keem/HARU/assets/113224939/32db8db9-d7e7-40cd-9875-7bc0fab8625f)

### Key Features

- Step-by-step JLPT vocabulary learning (N1~N5)
- Flashcards (Front: Kanji / Back: Part of speech, meaning, example sentence, native TTS pronunciation)
- Multiple-choice quiz function with result reports
- Manage bookmarked words and re-learn
- Dashboard graphs (progress rate, accuracy rate, attendance)
- Study streak visualization

### Tech Stack (Frontend)

- **Language**: Java (Android)
- **Framework/Tool**: Android Studio
- **Libraries & APIs**: Retrofit2, Room, Google Mobile Service (GMS), Text-to-Speech, MPAndroidChart

### Tech Stack (Backend/ETL)

- **Language**: Python
- **Library**: Selenium (automated word data collection)

### Role

#### **App-wide UI/UX Design & Implementation**

- Developed flashcards, quiz, and dashboard screens
- Applied color-based attendance/streak visualization

#### **TTS Integration**

- Provided native pronunciation using Google TTS API

#### **Data Management**

- Stored and managed vocabulary/learning results locally with Room DB

#### **Data Collection Automation**

- Collected and refined JLPT vocabulary/example sentence data with Python + Selenium

### Expected Impact

- Gradual exposure to kanji vocabulary through step-by-step learning
- Context understanding of vocabulary usage with example sentences
- Accurate pronunciation learning via native TTS
- Repetition learning and achievement tracking with bookmarks and statistics
$mdx$,
  $mdx$
![](https://github.com/6-keem/HARU/assets/113224939/32db8db9-d7e7-40cd-9875-7bc0fab8625f)

### 主な機能

- JLPTレベル(N1~N5)別の段階的単語学習
- フラッシュカード（表: 漢字 / 裏: 品詞、意味、例文、ネイティブTTS発音）
- 四択テスト機能と結果レポート
- ブックマーク単語の管理と再学習
- ダッシュボードグラフ（進度率、正答率、出席状況）
- 学習ストリーク（連続学習記録）の可視化

### 技術スタック (フロントエンド)

- **言語**: Java (Android)
- **フレームワーク/ツール**: Android Studio
- **ライブラリ・API**: Retrofit2, Room, Google Mobile Service (GMS), Text-to-Speech, MPAndroidChart

### 技術スタック (バックエンド/ETL)

- **言語**: Python
- **ライブラリ**: Selenium（単語データ収集自動化）

### 役割

#### **アプリ全体のUI/UX設計と実装**

- フラッシュカード、テスト、ダッシュボード画面を開発
- 色ベースの出席・ストリーク可視化を適用

#### **TTS機能連携**

- Google TTS APIを活用してネイティブ発音を提供

#### **データ管理**

- Room DBを利用して単語/学習結果をローカル保存・管理

#### **データ収集自動化**

- Python + SeleniumでJLPT単語/例文データをクロール・整形

### プロジェクト期待効果

- 段階的学習で漢字単語に徐々に慣れる
- 例文ベースの学習で単語使用の文脈を把握
- ネイティブ発音で正しい発音を学習
- ブックマークと統計による繰り返し学習と達成感を確保
$mdx$,
  'https://github.com/6-keem/HARU', '2024-05', '2024-06'
),
(
  'sherpa',
  '셰르파 🦮', 'Sherpa 🦮', 'シェルパ 🦮',
  '사회적 약자를 위한 네비게이션',
  'Navigation app for socially vulnerable people',
  '社会的弱者のためのナビゲーションアプリ',
  'Android, Jetpack Compose, SpringBoot, Firebase', 'Android, Jetpack Compose, Spring Boot, Firebase', 'Android, Jetpack Compose, Spring Boot, Firebase',
  $mdx$
### 주요 기능

- 보호자-피보호자 연동 및 원터치 연락 기능
- 실시간 위치 공유 및 보호자에 의한 경로 설정
- 사고 다발 지역 데이터 기반 경로 안내 (우회 기능 포함)
- 캘린더를 통한 이동 일정 예약 및 관리

### 기술 스택 (프론트엔드)

- **프레임워크**: Jetpack Compose (Android Native)

### 기술 스택 (백엔드)

- **프레임워크**: Spring Framework
- **DB**: MariaDB

### 역할

- 일정 관리 및 캘린더 기능 구현
- 사고 다발 지역 데이터를 기반으로 경로 표시 기능 개발

### 프로젝트 기대 효과

- 사회적 약자의 이동 안전성 향상: 사고 다발 지역을 자동으로 회피하는 경로 안내로 위험 노출을 최소화
- 보호자 안심 서비스 제공: 보호자가 실시간으로 피보호자의 위치를 확인하고, 긴급 시 즉시 연락 가능
- 생활 편의성 증대: 이동 일정 예약 및 알림 기능으로 반복 이동의 효율성 개선
- 지역 사회 연계 가능성: 공공 데이터(사고 다발 구역 등)를 활용해 지자체 안전 서비스와의 연동 확장성 확보
$mdx$,
  $mdx$
### Main Features

- Guardian–ward linking and one-touch emergency contact
- Real-time location sharing and route setup by guardian
- Route guidance based on accident-prone area data (with detour function)
- Route scheduling and management through an integrated calendar

### Tech Stack (Frontend)

- **Framework:** Jetpack Compose (Android Native)

### Tech Stack (Backend)

- **Framework:** Spring Framework
- **Database:** MariaDB

### Role

- Implemented schedule management and calendar features
- Developed route visualization based on accident-prone area data

### Expected Impact

- **Enhanced travel safety for vulnerable users:** Reduces exposure to risk by avoiding accident-prone areas
- **Peace of mind for guardians:** Real-time location tracking and instant emergency contact
- **Improved daily convenience:** Route scheduling and notifications streamline repetitive travel
- **Potential for public collaboration:** Leverages open data to enable integration with local government safety services
$mdx$,
  $mdx$
### 主な機能

- 保護者と被保護者の連携・ワンタッチ連絡機能
- 保護者による経路設定とリアルタイム位置共有
- 事故多発地域データに基づく経路案内（迂回機能付き）
- カレンダーを用いた移動スケジュール管理

### 技術スタック（フロントエンド）

- **フレームワーク:** Jetpack Compose（Android ネイティブ）

### 技術スタック（バックエンド）

- **フレームワーク:** Spring Framework
- **データベース:** MariaDB

### 役割

- スケジュール管理およびカレンダー機能の実装
- 事故多発地域データに基づく経路表示機能の開発

### プロジェクトの期待効果

- **社会的弱者の移動安全性向上:** 事故多発地域を自動的に回避することでリスクを最小化
- **保護者への安心提供:** 被保護者の位置をリアルタイムで確認し、緊急時に即連絡可能
- **生活の利便性向上:** スケジュール予約や通知機能により、日常の移動を効率化
- **地域社会との連携可能性:** 公共データ（事故多発地域など）を活用し、自治体の安全サービスとの連携が可能
$mdx$,
  'https://github.com/6-keem/sherpa', '2024-03', '2024-08'
),
(
  'type',
  'Typing Game 👾', 'Typing Game 👾', 'タイピングゲーム 👾',
  '영어 및 프로그래밍 학습을 위한 콘솔 기반 타자 게임',
  'Console-based typing game for learning English and programming',
  '英語とプログラミング学習のためのコンソール型タイピングゲーム',
  'Console Game, C, ASCII Art, Game Development', 'Console Game, C, ASCII Art, Game Development', 'Console Game, C, ASCII Art, Game Development',
  $mdx$
![](https://github.com/user-attachments/assets/dd304e10-74a8-4596-b987-237af2a63bf9)

### 주요 기능

- **타자 학습 게임플레이**

  - 영어·프로그래밍 문장을 제한 시간 내에 입력
  - 정확히 입력 시 플레이어 공격, 오타나 시간 초과 시 몬스터 공격

- **난이도 및 전투 시스템**

  - 난이도에 따라 몬스터 종류·등장 확률·아이템 드랍률·보스전 패턴 변경
  - 몬스터 3종(유령, 해골, 토끼) 및 각기 다른 능력치·스킬 보유
  - 보스전에서는 이동·점프·공격 조작 및 문제 풀이가 결합된 액션 진행

- **아이템 및 능력치 성장**

  - 몬스터 처치 시 5종류의 보상 상자 랜덤 드랍
  - 목숨, 공격력, 방어력 등 능력치 강화 가능

- **게임 인터페이스 및 애니메이션**
  - 공격·피격·사망·보상·스텟창·타이머 등 다양한 화면 연출 구현
  - 올바른 입력/오타에 따른 실시간 시각적 피드백 제공

### 역할

- **전체 게임 기획 및 구현**
  - 콘솔 기반 화면 제어 및 ASCII 아트 활용
  - 몬스터/보스전 로직 및 난이도 시스템 설계
  - 플레이어 능력치, 아이템 드랍, 전투 인터랙션 기능 구현

### 프로젝트 소감

- 처음으로 진행한 학과 프로젝트로, 화면 제어와 ASCII 기반 그래픽 처리에 적응하는 데 시간이 걸렸음
- 초기 구상한 아이디어를 최대한 반영하려 노력했지만 언어·표현 한계로 일부 아쉬움 존재
- 총 4,300라인 이상의 코드를 작성하며 가장 많은 시간을 투자한 프로젝트였고, 문제 해결 과정에서 성취감을 크게 느낌
- 구현 실력이 확실히 향상되었고, **내가 할 수 있는 것과 할 수 없는 것을 명확히 인지**하게 된 의미 있는 경험이었음
$mdx$,
  $mdx$
![](https://github.com/user-attachments/assets/dd304e10-74a8-4596-b987-237af2a63bf9)

### Key Features

- **Typing Practice Gameplay**

  - Enter English or programming sentences within a time limit
  - Correct input = player attacks, mistakes or timeout = monster attacks

- **Difficulty & Battle System**

  - Difficulty affects monster types, spawn rates, item drops, and boss patterns
  - Three monster types (Ghost, Skeleton, Rabbit), each with unique stats and skills
  - Boss battle combines movement, jumping, shooting, and problem-solving

- **Items & Stat Growth**

  - Defeated monsters drop one of five random reward boxes
  - Rewards enhance stats such as life, attack, and defense

- **Game Interface & Animation**
  - Visual effects for attacks, damage, death, rewards, status window, timer, etc.
  - Real-time feedback for correct and incorrect typing

### Role

- **Full Game Design & Implementation**
  - Console screen control with ASCII art
  - Monster/boss logic and difficulty system design
  - Implementation of player stats, item drops, and combat interactions

### Project Reflection

- My first university project; it took time to adapt to console screen control and ASCII graphics
- Tried to implement all initial ideas, though some were limited by language/ASCII constraints
- Wrote over 4,300 lines of code—the longest I’ve ever written—and felt great satisfaction solving problems
- Gained clearer awareness of what I can and cannot do, which significantly improved my implementation skills
$mdx$,
  $mdx$
![](https://github.com/user-attachments/assets/dd304e10-74a8-4596-b987-237af2a63bf9)

### 主な機能

- **タイピング練習プレイ**

  - 制限時間内に英語やプログラミング文を入力
  - 正確に入力すればプレイヤー攻撃、ミスや時間切れはモンスター攻撃

- **難易度とバトルシステム**

  - 難易度に応じてモンスター種類・出現率・アイテムドロップ率・ボスパターンが変化
  - モンスター3種（ゴースト、スケルトン、ウサギ）、それぞれ異なる能力値とスキルを所持
  - ボス戦では移動・ジャンプ・攻撃操作と問題解決が組み合わさったアクションを展開

- **アイテムと能力値成長**

  - モンスター撃破時に5種類の報酬ボックスがランダムにドロップ
  - ライフ、攻撃力、防御力などのステータスを強化可能

- **ゲームインターフェースとアニメーション**
  - 攻撃・被弾・死亡・報酬・ステータス画面・タイマーなど多彩な演出を実装
  - 正解入力/タイプミスに応じたリアルタイムフィードバックを提供

### 役割

- **ゲーム全体の企画と実装**
  - コンソール画面制御とASCIIアート活用
  - モンスター/ボス戦ロジックと難易度システム設計
  - プレイヤー能力値、アイテムドロップ、戦闘インタラクションの実装

### プロジェクト感想

- 初めての学科プロジェクトで、コンソール画面制御やASCIIグラフィック処理に慣れるまで時間がかかった
- 当初のアイデアを可能な限り反映させたが、言語や表現の制約で一部妥協点もあった
- 合計4,300行以上のコードを書き、最も時間を投資したプロジェクトであり、問題解決時に大きな達成感を得た
- 自分ができること・できないことを明確に認識し、実装力の向上につながった意義深い経験だった
$mdx$,
  'https://github.com/6-keem/ascii-type-battle', '2023-04', '2023-06'
);
