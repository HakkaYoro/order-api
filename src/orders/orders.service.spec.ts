import { NotFoundException, NotImplementedException } from "@nestjs/common";
import { Test, type TestingModule } from "@nestjs/testing";
import { getRepositoryToken } from "@nestjs/typeorm";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { OrderDelNegocio } from "./domain/entities/order.entity";
import { Clientes } from "./entities/clientes.entity";
import { OrdersService } from "./orders.service";

describe("OrdersService", () => {
	let service: OrdersService;
	let ordersRepo: {
		buscarPorId: any;
		guardar: any;
		buscarTodos: any;
		eliminar: any;
	};
	let clientesRepo: { findOneBy: any; save: any };
	beforeEach(async () => {
		ordersRepo = {
			buscarPorId: vi.fn(),
			guardar: vi.fn(),
			buscarTodos: vi.fn(),
			eliminar: vi.fn(),
		};
		clientesRepo = {
			findOneBy: vi.fn(),
			save: vi.fn(),
		};
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				OrdersService,
				{ provide: "OrdersRepository", useValue: ordersRepo },
				{ provide: getRepositoryToken(Clientes), useValue: clientesRepo },
			],
		}).compile();
		service = module.get<OrdersService>(OrdersService);
	});

	it("should be defined", async () => {
		expect(await service).toBeDefined();
	});

	it.todo("create: el PRIMER pedido creado tiene id 1; el segundo tiene id 2.");

	it("create: clientesRepo trae cliente → guardar recibe precio 250 y cantidad 6.", async () => {
		clientesRepo.findOneBy.mockResolvedValueOnce({
			id: 5,
			nomCompleto: "Remilia Scarlet",
		});
		await service.create({
			cliente: { id: 5, nomCompleto: "Remilia Scarlet" },
			item: "Bolsa de Arroz",
			cantidad: 6,
			precioUnitarioCentavos: 250,
		});
		expect(ordersRepo.guardar).toHaveBeenCalledTimes(1);
		const guardado = ordersRepo.guardar.mock.calls[0][0];
		expect(guardado.precioUnitarioCentavos).toBe(250);
		expect(guardado.cantidad.value).toBe(6);
	});

	it("findAll: buscarTodos devuelve [] → findAll devuelve 0.", async () => {
		ordersRepo.buscarTodos.mockResolvedValueOnce([]);
		expect(await service.findAll()).toHaveLength(0);
	});

	it("findOne: con un id existente → devuelve ese pedido.", async () => {
		const pedido = OrderDelNegocio.crear(6, 250);
		ordersRepo.buscarPorId.mockResolvedValueOnce(pedido);
		expect(await service.findOne(1)).toEqual(pedido);
	});

	it("findOne: con un id que NO existe.", async () => {
		ordersRepo.buscarPorId.mockResolvedValueOnce(null);
		await expect(service.findOne(67)).rejects.toThrow(
			new NotFoundException(`No existe el item con ID 67... Baka!`),
		);
	});

	it("remove: con un pedido → resuelve el mensaje y eliminar fue llamada con 1.", async () => {
		ordersRepo.buscarPorId.mockResolvedValueOnce(OrderDelNegocio.crear(6, 250));
		await expect(service.remove(1)).resolves.toEqual({
			message: "Eliminado satisfactoriamente el item con ID 1!",
		});
		expect(ordersRepo.eliminar).toHaveBeenCalledWith(1);
	});

	it("remove: id inexistente → lanza y eliminar NO fue llamada.", async () => {
		ordersRepo.buscarPorId.mockResolvedValueOnce(null);
		await expect(service.remove(1)).rejects.toThrow(
			new NotFoundException(`No existe el item con ID 1... Baka!`),
		);
		expect(ordersRepo.eliminar).not.toHaveBeenCalled();
	});

	it("update: lanza NotImplementedException.", async () => {
		await expect(service.update(1, { cantidad: 5 })).rejects.toThrow(
			NotImplementedException,
		);
	});
});
