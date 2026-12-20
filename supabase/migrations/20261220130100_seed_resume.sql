-- Seed the resume tables with the content of src/data/resume-data-{ko,en,jp}.tsx
-- and the tech stack badges that were hard-coded in the About page.

insert into public.resume_profile (
  id,
  name_ko, name_en, name_jp,
  initials_ko, initials_en, initials_jp,
  about_ko, about_en, about_jp,
  summary_ko, summary_en, summary_jp,
  location_ko, location_en, location_jp,
  location_link, avatar_url, email
) values (
  1,
  '김상준', 'SANGJUN KIM', 'キム・サンジュン',
  '상준', 'KEEM', 'サンジュン',
  '풀스택 개발자', 'Full Stack Developer', 'フルスタックエンジニア',
  $ko$**행동력**과 **포기하지 않는 집념**으로 문제를 해결하며 성장하는 개발자입니다.
**새로운 기술에 대한 탐구심**과 **꾸준한 학습 습관**을 바탕으로 끊임없이 역량을 확장하고 있으며, **사용자 중심의 사고**로 더 나은 경험을 제공하는 서비스를 만들어가고자 합니다.
또한 **팀원들과의 협업**을 통해 개인의 성장을 넘어 **좋은 결과**를 함께 만들어내는 것을 중요하게 생각하며, 이를 바탕으로 꾸준히 발전하는 **풀스택 개발자**가 되기를 꿈꾸고 있습니다.$ko$,
  $en$
A developer who grows by solving problems with **initiative** and **relentless perseverance**.
Continuously expanding my capabilities through **curiosity for new technologies** and **consistent learning habits**, I aim to create services that offer **better user experiences**.
I also value **teamwork**, working together with colleagues to achieve **great results**, and aspire to become a steadily evolving **full-stack developer**.
$en$,
  $jp$
**行動力**と**諦めない粘り強さ**で問題を解決し、成長するエンジニアです。
新しい技術への**好奇心**と**継続的な学習習慣**を基に、能力を絶えず拡張し、**ユーザー中心の思考**でより良い体験を提供するサービスを作りたいと考えています。
また、**チームメンバーとの協力**を通じて個人の成長を超え、**良い成果**を共に生み出すことを重視しており、それを基に着実に成長する**フルスタックエンジニア**になることを目指しています。
$jp$,
  'Seoul, South Korea, KST', 'Seoul, South Korea, KST', 'ソウル、韓国、KST',
  'https://www.google.com/maps/place/seoul',
  'https://avatars.githubusercontent.com/u/113224939?v=4',
  '6ukeem@gmail.com'
);

with work as (
  insert into public.resume_work (
    company_ko, company_en, company_jp,
    title_ko, title_en, title_jp,
    description_ko, description_en, description_jp,
    link, start_date, end_date, sort_order
  ) values (
    '에브리아이', 'Every I', 'Every I',
    'Full Stack Developer', 'Full Stack Developer', 'フルスタックエンジニア',
    '한성대학교 산학연계 프로젝트', 'Hansung University Industry-Academia Project', '漢城大学 産学連携プロジェクト',
    null, '2025.06', null, 0
  )
  returning id
)
insert into public.resume_work_point (work_id, text_ko, text_en, text_jp, sort_order)
select work.id, p.text_ko, p.text_en, p.text_jp, p.sort_order
from work, (values
  ('챗봇 인터페이스 개발', 'Developed chatbot interface', 'チャットボットインターフェース開発', 0),
  ('FastAPI 백앤드 서버 개발', 'Built FastAPI backend server', 'FastAPIバックエンドサーバー開発', 1),
  ('LangChain 파이프라인 구축', 'Implemented LangChain pipeline', 'LangChainパイプライン構築', 2),
  ('Neo4j 활용 Graph RAG 개발', 'Developed Graph RAG using Neo4j', 'Neo4jを活用したGraph RAG開発', 3)
) as p (text_ko, text_en, text_jp, sort_order);

insert into public.resume_education (
  school_ko, school_en, school_jp,
  degree_ko, degree_en, degree_jp,
  start_date, end_date, sort_order
) values
  ('한성대학교', 'Hansung University', '漢城大学',
   '컴퓨터공학부', 'Department of Computer Engineering', 'コンピュータ工学部',
   '2020', null, 0),
  ('킨키대학', 'Kindai University', '近畿大学',
   '정보학부 교환학생', 'Exchange Student, Department of Informatics', '情報学部 交換留学',
   '2025.09', null, 1);

insert into public.resume_social (name, url, icon, sort_order) values
  ('GitHub', 'https://github.com/6-keem', 'github', 0);

insert into public.resume_skill (name, badge_url, line, sort_order) values
  ('Flutter', 'https://img.shields.io/badge/Flutter-02569B?style=plastic&logo=Flutter&logoColor=white', 0, 0),
  ('React', 'https://img.shields.io/badge/React-61DAFB?style=plastic&logo=react&logoColor=black', 0, 1),
  ('Next.js', 'https://img.shields.io/badge/Next.js-000000?style=plastic&logo=nextdotjs&logoColor=white', 0, 2),
  ('Redux', 'https://img.shields.io/badge/Redux-764ABC?style=plastic&logo=redux&logoColor=white', 0, 3),
  ('Spring Boot', 'https://img.shields.io/badge/Spring Boot-6DB33F?style=plastic&logo=springboot&logoColor=white', 1, 0),
  ('Spring Security', 'https://img.shields.io/badge/Spring Security-6DB33F?style=plastic&logo=springsecurity&logoColor=white', 1, 1),
  ('FastAPI', 'https://img.shields.io/badge/FastAPI-009688?style=plastic&logo=fastapi&logoColor=ffffff', 1, 2),
  ('Docker', 'https://img.shields.io/badge/Docker-2496ED?style=plastic&logo=docker&logoColor=white', 1, 3),
  ('MySQL', 'https://img.shields.io/badge/MYSQL-4479A1?style=plastic&logo=mysql&logoColor=white', 2, 0),
  ('MariaDB', 'https://img.shields.io/badge/MariaDB-003545?style=plastic&logo=mariadb&logoColor=white', 2, 1),
  ('Redis', 'https://img.shields.io/badge/Redis-FF4438?style=plastic&logo=redis&logoColor=white', 2, 2),
  ('Firebase', 'https://img.shields.io/badge/Firebase-DD2C00?style=plastic&logo=firebase&logoColor=white', 2, 3),
  ('Git', 'https://img.shields.io/badge/Git-F05032?style=plastic&logo=git&logoColor=white', 3, 0),
  ('GitHub Actions', 'https://img.shields.io/badge/GitHub_Actions-2088FF?style=plastic&logo=githubactions&logoColor=white', 3, 1),
  ('Jenkins', 'https://img.shields.io/badge/Jenkins-D24939?style=plastic&logo=Jenkins&logoColor=white', 3, 2),
  ('Confluence', 'https://img.shields.io/badge/Confluence-172B4D?style=plastic&logo=confluence&logoColor=white', 3, 3),
  ('JIRA', 'https://img.shields.io/badge/JIRA-0052CC?style=plastic&logo=jira&logoColor=white', 3, 4);
