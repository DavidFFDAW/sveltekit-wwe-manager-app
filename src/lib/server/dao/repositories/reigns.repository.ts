import { Prisma, type ChampionshipReign } from '@prisma/client';
import { Repository } from './Repository';
import { ReignUtils } from '$lib/utils/reign.utils';
import type { RankingChampionshipReign, RankingReign } from '$lib/types/app.types';
import prisma from '$lib/server/prisma';

export class ReignsRepository extends Repository<
	ChampionshipReign,
	Prisma.ChampionshipReignCreateInput,
	Prisma.ChampionshipReignUpdateInput,
	Prisma.ChampionshipReignWhereInput,
	Prisma.ChampionshipReignFindManyArgs,
	Prisma.ChampionshipReignGroupByArgs,
	Prisma.ChampionshipReignAggregateArgs
> {
	protected requiredFields: string[] = [];

	constructor() {
		super('championshipReign');
	}


	getBaseReign(where: Prisma.ChampionshipReignWhereInput) {
		return this.getRow({
			select: {
				Wrestler: {
					select: {
						id: true,
						name: true,
						image_name: true
					}
				},
				Championship: {
					select: {
						id: true,
						name: true,
						image: true,
						gender: true,
						type: true,
					}
				},
				id: true,
				won_date: true,
				lost_date: true
			},
			where
		});
	}

	getCurrentReigns({ include }: { include?: Prisma.ChampionshipReignInclude } = {}) {
		return this.get({
			where: {
				current: true,
				lost_date: null,
			},
			include,
			orderBy: {
				won_date: 'asc',
			},
		});
	}

	getGroupedReignsWithCount(
		by: Array<keyof ChampionshipReign>,
		args: Omit<Prisma.ChampionshipReignGroupByArgs, 'by'>,
	): Promise<Prisma.ChampionshipReignGroupByOutputType[]> {
		const fields: Prisma.ChampionshipReignGroupByArgs = {
			by,
			_count: {
				championship_id: true,
			},
			_sum: {
				days: true,
			},
			orderBy: {
				_count: {
					championship_id: 'desc',
				},
			},
			...args,
		};
		return this.groupBy(fields);
	}

	getCurrentReignForChampionship(championshipId: number) {
		return this.getRow({
			where: {
				current: true,
				lost_date: null,
				championship_id: championshipId,
			},
			include: {
				Wrestler: true,
				Championship: true,
			},
			orderBy: {
				won_date: 'desc',
			},
		});
	}
	getBasicCurrentReignForChampionship(championshipId: number) {
		return this.getRow({
			where: {
				current: true,
				lost_date: null,
				championship_id: championshipId,
			},
			orderBy: {
				won_date: 'desc',
			},
		});
	}


	async finishReign(id: number, reign: ChampionshipReign, lostDate: Date) {
		if (isNaN(id)) throw new Error('Invalid reign ID');
		if (!(lostDate instanceof Date) || isNaN(lostDate.getTime()))
			throw new Error('Invalid lost date');

		const real_days = ReignUtils.getDaysBetweenDates(reign.won_date, lostDate);
		return this.updateById(id, {
			lost_date: lostDate,
			days: real_days,
			current: false,
		});
	}

	async getRankingByWrestler(): Promise<RankingReign[]> {
		const list = await this.prisma.$queryRaw`SELECT
            COUNT(w.name) AS total_reigns,
            SUM(r.days) AS total_days, w.id AS wrestler_id, w.name, w.image_name AS wrestler_image
            FROM championship_reigns r 
            JOIN wrestler w 
            ON (r.wrestler_id = w.id OR r.partner = w.id) 
            JOIN championship c ON c.id = r.championship_id 
            GROUP BY w.id ORDER BY total_days DESC, total_reigns DESC` as RankingReign[];

		return list.map((item) => ({
			name: item.name,
			total_reigns: Number(item.total_reigns),
			total_days: Number(item.total_days),
			calculated_time: ReignUtils.getDaysAndMonths(Number(item.total_days)),
			wrestler_id: Number(item.wrestler_id),
			wrestler_image: item.wrestler_image,
		}));
	}

	async getRankingByChampionships(): Promise<RankingChampionshipReign[]> {
		const list = await this.prisma.$queryRaw`SELECT
            COUNT(c.name) AS times_won, 
            SUM(r.days) AS total_days, w.name, w.image_name AS wrestler_image, c.name AS championship_name, c.id AS championship_id, c.image AS championship_image
            FROM championship_reigns r 
            JOIN wrestler w 
            ON (r.wrestler_id = w.id OR r.partner = w.id)
            JOIN championship c 
            ON c.id = r.championship_id 
            GROUP BY c.id, w.id ORDER BY total_days DESC, times_won DESC ` as RankingChampionshipReign[];

		return list.map((item) => ({
			name: item.name,
			times_won: Number(item.times_won),
			total_days: Number(item.total_days),
			calculated_time: ReignUtils.getDaysAndMonths(Number(item.total_days)),
			championship_id: Number(item.championship_id),
			wrestler_image: item.wrestler_image,
			championship_name: item.championship_name,
			championship_image: item.championship_image,
		}));
	}

	public executeCurrentReignsCronJob(): Promise<number> {
		return this.prisma.$executeRaw`UPDATE championship_reigns SET days = DATEDIFF(CURDATE(), won_date) WHERE lost_date IS NULL;`;
	}
	public updateDaysOfNonCurrentReigns(): Promise<number> {
		return this.prisma.$queryRaw`UPDATE championship_reigns SET days = DATEDIFF(lost_date, won_date) WHERE lost_date IS NOT NULL;`;
	}

	getModel() {
		return this.prisma.championshipReign;
	}
	
	public async getWrestlerRankingForChampionship(championshipId: number) {
		const rows = await this.prisma.$queryRaw<{
			wrestler_id: number;
			name: string;
			wrestler_image: string | null;
			total_reigns: bigint;
			total_days: Prisma.Decimal | bigint | number;
		}[]>`
		SELECT
			w.id AS wrestler_id,
			w.name,
			w.image_name AS wrestler_image,
			COUNT(*) AS total_reigns,
			SUM(r.days) AS total_days
		FROM championship_reigns r
		INNER JOIN wrestler w
			ON (w.id = r.wrestler_id OR w.id = r.partner)
		WHERE r.championship_id = ${championshipId}
		GROUP BY w.id, w.name, w.image_name
		ORDER BY total_reigns DESC, total_days DESC, w.id ASC
	`;

		return rows.map(row => ({
			...row,
			total_reigns: Number(row.total_reigns),
			total_days: Number(row.total_days)
		}));
	}

	public getLongestReignForChampionship(championshipId: number) {
		return this.prisma.championshipReign.findFirst({
			where: {
				championship_id: championshipId
			},
			include: {
				Wrestler: true,
				Partner: true,
				Team: true
			},
			orderBy: [
				{ days: 'desc' },
				{ won_date: 'asc' },
				{ id: 'asc' }
			]
		});
	}

	public getShortestReignForChampionship(championshipId: number) {
		return this.prisma.championshipReign.findFirst({
			where: {
				championship_id: championshipId,
				current: false,
				lost_date: { not: null }
			},
			include: {
				Wrestler: true,
				Partner: true,
				Team: true
			},
			orderBy: [
				{ days: 'asc' },
				{ won_date: 'asc' },
				{ id: 'asc' }
			]
		});
	}

	public getMoreDefencesReignForChampionship(championshipId: number) {
		return this.prisma.championshipReign.findFirst({
			where: {
				championship_id: championshipId,
				defences: { gt: 0 }
			},
			include: {
				Wrestler: true,
				Partner: true,
				Team: true
			},
			orderBy: {
				defences: 'desc'
			}
		});
	}

	incrementDefences(id: number[], incrementBy: number = 1) {
		if (!Array.isArray(id) || id.some(isNaN)) throw new Error('Invalid reign ID');
		if (isNaN(incrementBy)) throw new Error('Invalid increment value');

		return prisma.championshipReign.updateMany({
			where: {
				id: {
					in: id
				}
			},
			data: {
				defences: {
					increment: incrementBy
				},
				last_time_updated: new Date()
			}
		});
	}
}

export const reigns = new ReignsRepository();
export default prisma.championshipReign;
