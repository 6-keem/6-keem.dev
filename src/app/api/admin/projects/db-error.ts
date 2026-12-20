import { NextResponse } from 'next/server';
import { dbError } from '@/lib/admin-api';

// Turns the project table's constraint violations into messages the admin can act on.
export function projectDbError(error: { code?: string }) {
  if (error.code === '23505') {
    return NextResponse.json({ message: '이미 사용 중인 slug입니다 (휴지통 포함).' }, { status: 409 });
  }
  if (error.code === '23514') {
    return NextResponse.json({ message: '시작/종료는 YYYY-MM 형식이어야 합니다.' }, { status: 400 });
  }
  return dbError(error);
}
