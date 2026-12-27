export function PostDate({ date }: { date: string }) {
  const [year, month, day] = date.split("-").map(Number);
  return <time dateTime={date}>{`${year}년 ${month}월 ${day}일`}</time>;
}
