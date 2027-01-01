import { writeFile, readFile, rename } from 'node:fs/promises'
import { join } from 'node:path'
import { questions, hits, allRows, markIds, marks } from '../lib/model'
import { readWeek, makeReader, type Reader } from '../lib/extract'

async function main() {
  const dir = process.argv[2] === '--cache' ? process.argv[3] : undefined
  const key = process.env.GENRANK_API_KEY
  if (!key && !dir) throw Error('GENRANK_API_KEY를 서버 환경 변수에 설정해 주세요.')
  const read: Reader = dir
    ? async (id) =>
        JSON.parse(
          await readFile(
            join(
              dir,
              encodeURIComponent('/questions/' + questions[id].slug + '/results') + '.json',
            ),
            'utf8',
          ),
        )
    : makeReader(key!)
  const data = await readWeek(read)
  const tmp = 'data/week.json.tmp'
  await writeFile(tmp, JSON.stringify(data, null, 2) + '\n')
  await rename(tmp, 'data/week.json')
  const rows = allRows(data)
  console.log(data.week + ' 시작 주 · 유효 응답 ' + rows.length + '건')
  for (const mark of markIds) console.log(marks[mark], hits(rows, mark))
}
main().catch((err) => {
  console.error('집계를 교체하지 못했습니다.', err?.code ?? '키와 연결을 확인하세요.')
  process.exitCode = 1
})
