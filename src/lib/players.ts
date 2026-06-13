import { readFile } from 'node:fs/promises';
import path from 'node:path';

export type RawPlayer = {
	numero?: number | string;
	nombre?: string;
	apellido?: string;
	nombres?: string;
	apellidos?: string;
	area: string;
	celular: string;
	sexo?: string;
	genero?: string;
};

export type Player = {
	id: string;
	number: string;
	fullName: string;
	area: string;
	phone: string;
	gender: 'masculino' | 'femenino';
	avatar: string;
};

const normalizeGender = (value: string | undefined, index: number): Player['gender'] => {
	const normalized = value?.trim().toLowerCase();

	if (normalized === 'femenino' || normalized === 'mujer' || normalized === 'female') {
		return 'femenino';
	}

	if (normalized === 'masculino' || normalized === 'hombre' || normalized === 'male') {
		return 'masculino';
	}

	return index % 2 === 0 ? 'masculino' : 'femenino';
};

export const loadPlayers = async () => {
	const jsonPath = path.resolve(process.cwd(), 'public', 'jugadores.json');
	const source = await readFile(jsonPath, 'utf-8');
	const parsed = JSON.parse(source) as { jugadores?: RawPlayer[] };

	return (parsed.jugadores ?? []).map((player, index) => {
		const gender = normalizeGender(player.sexo ?? player.genero, index);
		const firstName = player.nombre ?? player.nombres ?? '';
		const lastName = player.apellido ?? player.apellidos ?? '';
		const fullName = `${firstName} ${lastName}`.trim() || `Jugador ${index + 1}`;
		const rawNumber = player.numero ?? index + 1;

		return {
			id: `${rawNumber}-${fullName}-${index}`,
			number: String(rawNumber).padStart(2, '0'),
			fullName,
			area: player.area,
			phone: player.celular?.trim() || 'Sin celular',
			gender,
			avatar: gender === 'femenino' ? '/fem.png' : '/mas.png',
		} satisfies Player;
	});
};
