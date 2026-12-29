"use client";
// Generado por «npm run paquete» desde src/components/. No se edita a mano.
import { jsx, jsxs } from "react/jsx-runtime";
import { IconAlertCircle, IconAlertTriangle, IconBell, IconCircleCheck, IconInfoCircle, IconLoader2, IconX } from "@tabler/icons-react";
import { useEffect, useId, useRef, useState } from "react";
// src/lib/cn.ts
/**
* Junta clases de CSS y descarta las que estén vacías.
* Permite escribir condiciones sin acabar con espacios sueltos:
*   cn('p-4', activo && 'bg-teal-50')
*/
function cn(...clases) {
	return clases.filter(Boolean).join(" ");
}
// src/components/Badge.tsx
var VARIANTES$1 = {
	neutral: "bg-badge-background-neutral-subtle text-badge-text-neutral border-badge-border-neutral",
	info: "bg-badge-background-info-subtle text-badge-text-info border-badge-border-info",
	success: "bg-badge-background-success-subtle text-badge-text-success border-badge-border-success",
	warning: "bg-badge-background-warning-subtle text-badge-text-warning border-badge-border-warning",
	error: "bg-badge-background-error-subtle text-badge-text-error border-badge-border-error"
};
/** Color del icono en cada variante. */
var ICONOS$2 = {
	neutral: "text-badge-icon-neutral",
	info: "text-badge-icon-info",
	success: "text-badge-icon-success",
	warning: "text-badge-icon-warning",
	error: "text-badge-icon-error"
};
var TAMANOS$2 = {
	sm: "h-badge-height-sm gap-badge-gap-sm px-badge-padding-x-sm text-badge-font-size-sm",
	md: "h-badge-height-md gap-badge-gap-md px-badge-padding-x-md text-badge-font-size-md"
};
var TAMANO_ICONO$2 = {
	sm: "size-badge-icon-size-sm",
	md: "size-badge-icon-size-md"
};
function Badge({ variant = "neutral", size = "sm", iconStart: IconStart, className, children, ...resto }) {
	return /* @__PURE__ */ jsxs("span", {
		className: cn("inline-flex items-center rounded-badge-radius border-badge-border-width font-badge-font-weight", VARIANTES$1[variant], TAMANOS$2[size], className),
		...resto,
		children: [IconStart && /* @__PURE__ */ jsx(IconStart, {
			className: cn(TAMANO_ICONO$2[size], "stroke-badge-icon-stroke", ICONOS$2[variant]),
			"aria-hidden": "true"
		}), children]
	});
}
// src/components/Button.tsx
var VARIANTES = {
	primary: "bg-button-background-brand text-button-text-brand-inverted hover:bg-button-background-brand-hover active:bg-button-background-brand-pressed",
	secondary: "border-button-border-width border-button-border-neutral-strong bg-button-background-neutral text-button-text-neutral hover:bg-button-background-neutral-hover active:bg-button-background-neutral-pressed",
	ghost: "text-button-text-neutral hover:bg-button-background-neutral-hover active:bg-button-background-neutral-pressed",
	error: "bg-button-background-error text-button-text-error-inverted hover:bg-button-background-error-hover active:bg-button-background-error-pressed"
};
/** Color de los iconos y de la rueda de carga en cada variante. */
var ICONOS$1 = {
	primary: "text-button-icon-brand-inverted",
	secondary: "text-button-icon-neutral",
	ghost: "text-button-icon-neutral",
	error: "text-button-icon-error-inverted"
};
/** Alto, hueco entre icono y texto, y letra. */
var TAMANOS$1 = {
	sm: "h-button-height-sm gap-button-gap-sm text-button-font-size-sm",
	md: "h-button-height-md gap-button-gap-md text-button-font-size-md",
	lg: "h-button-height-lg gap-button-gap-lg text-button-font-size-lg"
};
/** Relleno lateral cuando el botón lleva texto. */
var RELLENO = {
	sm: "px-button-padding-x-sm",
	md: "px-button-padding-x-md",
	lg: "px-button-padding-x-lg"
};
/** Sin texto el botón es cuadrado: mismo ancho que alto. */
var CUADRADO = {
	sm: "w-button-height-sm",
	md: "w-button-height-md",
	lg: "w-button-height-lg"
};
/** Tamaño de los iconos y de la rueda de carga. */
var TAMANO_ICONO$1 = {
	sm: "size-button-icon-size-sm",
	md: "size-button-icon-size-md",
	lg: "size-button-icon-size-lg"
};
function Button({ variant = "primary", size = "md", iconStart: IconStart, iconEnd: IconEnd, isLoading = false, fullWidth = false, type = "button", disabled, onClick, className, children, ...resto }) {
	const soloIcono = children === void 0;
	const claseIcono = cn(TAMANO_ICONO$1[size], "stroke-button-icon-stroke", ICONOS$1[variant], "group-disabled:text-button-icon-neutral-disabled group-aria-disabled:text-button-icon-neutral-disabled");
	const rueda = /* @__PURE__ */ jsx(IconLoader2, {
		className: cn("animate-spin", claseIcono),
		"aria-hidden": "true"
	});
	return /* @__PURE__ */ jsxs("button", {
		type,
		disabled,
		"aria-disabled": isLoading || void 0,
		"aria-busy": isLoading || void 0,
		onClick: isLoading ? (evento) => evento.preventDefault() : onClick,
		className: cn("group inline-flex shrink-0 items-center justify-center rounded-button-radius font-button-font-weight transition-colors", "focus-visible:outline-button-border-width-focus focus-visible:outline-offset-button-border-width-focus focus-visible:outline-button-border-focus focus-visible:shadow-button-elevation-focus", "disabled:pointer-events-none disabled:bg-button-background-neutral-disabled disabled:text-button-text-neutral-disabled", "aria-disabled:pointer-events-none aria-disabled:bg-button-background-neutral-disabled aria-disabled:text-button-text-neutral-disabled", VARIANTES[variant], TAMANOS$1[size], soloIcono ? CUADRADO[size] : RELLENO[size], fullWidth && !soloIcono && "w-full", className),
		...resto,
		children: [
			isLoading ? rueda : IconStart && /* @__PURE__ */ jsx(IconStart, {
				className: claseIcono,
				"aria-hidden": "true"
			}),
			children,
			isLoading && children !== void 0 && /* @__PURE__ */ jsx("span", {
				className: "sr-only",
				children: "(cargando)"
			}),
			!isLoading && IconEnd && /* @__PURE__ */ jsx(IconEnd, {
				className: claseIcono,
				"aria-hidden": "true"
			})
		]
	});
}
// src/components/Card.tsx
var PULSABLE = cn("cursor-pointer text-left outline-none", "after:absolute after:inset-space-none after:rounded-card-radius", "focus-visible:after:outline-card-border-width-focus focus-visible:after:outline-offset-card-border-width-focus focus-visible:after:outline-card-border-focus focus-visible:after:shadow-card-elevation-focus");
function Card({ title, description, iconStart: IconStart, action, footer, headingLevel = 3, interactive = false, onClick, href, className, children, ...resto }) {
	const hayCabecera = Boolean(title || description || IconStart || action);
	const Encabezado = `h${headingLevel}`;
	const titulo = !interactive ? title : href !== void 0 ? /* @__PURE__ */ jsx("a", {
		href,
		className: PULSABLE,
		children: title
	}) : /* @__PURE__ */ jsx("button", {
		type: "button",
		onClick,
		className: PULSABLE,
		children: title
	});
	return /* @__PURE__ */ jsxs("div", {
		className: cn("rounded-card-radius border-card-border-width border-card-border-neutral bg-card-background-neutral shadow-card-elevation", interactive && "relative transition-colors hover:border-card-border-brand-hover hover:shadow-card-elevation-hover", className),
		...resto,
		children: [
			hayCabecera && /* @__PURE__ */ jsxs("div", {
				className: "flex items-start gap-card-gap p-card-padding",
				children: [
					IconStart && /* @__PURE__ */ jsx("span", {
						className: "flex size-card-icon-box shrink-0 items-center justify-center rounded-card-radius-icon bg-card-background-brand-subtle text-card-icon-brand",
						children: /* @__PURE__ */ jsx(IconStart, {
							className: "size-card-icon-size stroke-card-icon-stroke",
							"aria-hidden": "true"
						})
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "min-w-0 flex-1",
						children: [title && /* @__PURE__ */ jsx(Encabezado, {
							className: "text-card-font-size-title text-card-text-neutral",
							children: titulo
						}), description && /* @__PURE__ */ jsx("p", {
							className: "mt-card-gap-description text-card-font-size-description text-card-text-neutral-subtle",
							children: description
						})]
					}),
					action && /* @__PURE__ */ jsx("div", {
						className: "relative shrink-0",
						children: action
					})
				]
			}),
			children && /* @__PURE__ */ jsx("div", {
				className: cn("px-card-padding pb-card-padding", !hayCabecera && "pt-card-padding"),
				children
			}),
			footer && /* @__PURE__ */ jsx("div", {
				className: "relative border-t-card-border-width border-card-border-neutral px-card-padding py-card-padding-footer",
				children: footer
			})
		]
	});
}
// src/components/Dialog.tsx
/** Ancho máximo del panel. */
var ANCHOS = {
	sm: "max-w-dialog-content-width-sm",
	md: "max-w-dialog-content-width-md",
	lg: "max-w-dialog-content-width-lg"
};
/**
* Usa el elemento <dialog> nativo, abierto con showModal(). Así el navegador hace solo
* lo difícil: deja el resto de la página inerte (ni se pulsa ni se llega con Tab),
* mantiene el foco dentro, lo cierra con Esc y pinta el velo (::backdrop).
*/
function Dialog({ open, onClose, title, description, size = "md", children, footer, className, ...resto }) {
	const dialogo = useRef(null);
	const idTitulo = useId();
	const idDescripcion = useId();
	const abierto = useRef(open);
	const focoPrevio = useRef(null);
	const pulsadoFuera = useRef(false);
	const [contenidoMontado, setContenidoMontado] = useState(false);
	useEffect(() => {
		abierto.current = open;
		const elemento = dialogo.current;
		if (!elemento) return;
		if (open && !elemento.open) {
			focoPrevio.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
			elemento.showModal();
			setContenidoMontado(true);
		} else if (!open && elemento.open) elemento.close();
	}, [open]);
	const alCerrar = () => {
		setContenidoMontado(false);
		const previo = focoPrevio.current;
		const activo = document.activeElement;
		if (previo?.isConnected && (!activo || activo === document.body || dialogo.current?.contains(activo))) previo.focus();
		if (abierto.current) onClose();
	};
	const alPulsarAbajo = (evento) => {
		pulsadoFuera.current = evento.target === evento.currentTarget;
	};
	const alPulsar = (evento) => {
		if (pulsadoFuera.current && evento.target === evento.currentTarget) onClose();
		pulsadoFuera.current = false;
	};
	return /* @__PURE__ */ jsx("dialog", {
		ref: dialogo,
		"aria-labelledby": idTitulo,
		"aria-describedby": description ? idDescripcion : void 0,
		onClose: alCerrar,
		onMouseDown: alPulsarAbajo,
		onClick: alPulsar,
		className: cn("size-full max-h-none max-w-none items-center justify-center bg-transparent p-dialog-padding-viewport open:flex", "backdrop:bg-dialog-backdrop-neutral"),
		children: /* @__PURE__ */ jsxs("div", {
			className: cn("max-h-full w-full overflow-y-auto rounded-dialog-radius bg-dialog-background-neutral p-dialog-padding text-dialog-text-neutral shadow-dialog-elevation", ANCHOS[size], className),
			...resto,
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "flex items-start gap-dialog-gap-header",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ jsx("h2", {
							id: idTitulo,
							className: "text-dialog-font-size-title",
							children: title
						}), description && /* @__PURE__ */ jsx("p", {
							id: idDescripcion,
							className: "mt-dialog-gap-description text-dialog-font-size-description text-dialog-text-neutral-subtle",
							children: description
						})]
					}), /* @__PURE__ */ jsx(Button, {
						variant: "ghost",
						size: "sm",
						iconStart: IconX,
						"aria-label": "Cerrar",
						onClick: onClose
					})]
				}),
				contenidoMontado && children && /* @__PURE__ */ jsx("div", {
					className: "mt-dialog-gap text-dialog-font-size-body",
					children
				}),
				contenidoMontado && footer && /* @__PURE__ */ jsx("div", {
					className: "mt-dialog-gap flex flex-wrap justify-end gap-dialog-gap-footer",
					children: footer
				})
			]
		})
	});
}
// src/components/Input.tsx
/** Alto y esquinas de la caja que rodea al campo. */
var CAJA = {
	sm: "h-input-height-sm rounded-input-radius-sm",
	md: "h-input-height-md rounded-input-radius-md",
	lg: "h-input-height-lg rounded-input-radius-lg"
};
/** Tamaño de la letra escrita. */
var TEXTO = {
	sm: "text-input-font-size-sm",
	md: "text-input-font-size-md",
	lg: "text-input-font-size-lg"
};
var TAMANO_ICONO = {
	sm: "size-input-icon-size-sm",
	md: "size-input-icon-size-md",
	lg: "size-input-icon-size-lg"
};
function Input({ label, hint, invalid = false, errorMessage, iconStart: IconStart, size = "md", id, className, disabled, ...resto }) {
	const idAuto = useId();
	const idCampo = id ?? idAuto;
	const idMensaje = `${idCampo}-mensaje`;
	const hayError = invalid || Boolean(errorMessage);
	const mensaje = errorMessage || hint;
	return /* @__PURE__ */ jsxs("div", {
		className: "w-full",
		children: [
			label && /* @__PURE__ */ jsx("label", {
				htmlFor: idCampo,
				className: "mb-input-gap-label block text-input-font-size-label text-input-text-neutral",
				children: label
			}),
			/* @__PURE__ */ jsxs("div", {
				className: cn("flex items-center gap-input-gap border-input-border-width px-input-padding-x transition-colors", "has-[input:focus-visible]:outline-input-border-width-focus has-[input:focus-visible]:outline-offset-input-border-width-focus has-[input:focus-visible]:outline-input-border-focus has-[input:focus-visible]:shadow-input-elevation-focus", disabled ? "cursor-not-allowed bg-input-background-neutral-disabled" : "bg-input-background-neutral", hayError ? "border-input-border-error" : "border-input-border-neutral-strong", CAJA[size]),
				children: [IconStart && /* @__PURE__ */ jsx(IconStart, {
					"aria-hidden": "true",
					className: cn("pointer-events-none shrink-0 stroke-input-icon-stroke", TAMANO_ICONO[size], hayError ? "text-input-icon-error" : "text-input-icon-neutral-subtle")
				}), /* @__PURE__ */ jsx("input", {
					id: idCampo,
					disabled,
					"aria-invalid": hayError || void 0,
					"aria-describedby": mensaje ? idMensaje : void 0,
					className: cn("h-full min-w-0 flex-1 bg-transparent font-input-font-weight text-input-text-neutral outline-none", "placeholder:text-input-text-neutral-subtle", "disabled:cursor-not-allowed disabled:text-input-text-neutral-disabled", TEXTO[size], className),
					...resto
				})]
			}),
			mensaje && /* @__PURE__ */ jsx("p", {
				id: idMensaje,
				className: cn("mt-input-gap-message text-input-font-size-message", errorMessage ? "text-input-text-error" : "text-input-text-neutral-subtle"),
				children: mensaje
			})
		]
	});
}
// src/components/Switch.tsx
/** El dibujo de la pista y de la bolita según esté activado, sin activar o desactivado. */
function colores(checked, disabled) {
	if (disabled) return {
		pista: "border-switch-border-neutral-strong bg-switch-background-neutral-disabled",
		bolita: "text-switch-icon-neutral-disabled"
	};
	if (checked) return {
		pista: "border-transparent bg-switch-background-brand group-hover:bg-switch-background-brand-hover",
		bolita: "text-switch-icon-brand-inverted"
	};
	return {
		pista: "border-switch-border-neutral-strong bg-switch-background-neutral group-hover:bg-switch-background-neutral-hover",
		bolita: "text-switch-icon-neutral-subtle"
	};
}
/**
* Por dentro es una casilla nativa (<input type="checkbox">) con role="switch", invisible
* y del tamaño de la pista. Así el navegador hace solo lo difícil: se alcanza con Tab, se
* cambia con Espacio o con un clic, y el lector de pantalla dice si está activado.
*/
function Switch({ label, checked, disabled = false, className, ...resto }) {
	const { pista, bolita } = colores(checked, disabled);
	const cursor = disabled ? "cursor-not-allowed" : "cursor-pointer";
	return /* @__PURE__ */ jsxs("label", {
		className: cn("group inline-flex items-center gap-switch-gap", cursor, className),
		children: [/* @__PURE__ */ jsxs("span", {
			className: cn("relative flex h-switch-height w-switch-width shrink-0 items-center rounded-switch-radius border-switch-border-width p-switch-padding transition-colors", "has-[input:focus-visible]:outline-switch-border-width-focus has-[input:focus-visible]:outline-offset-switch-border-width-focus has-[input:focus-visible]:outline-switch-border-focus has-[input:focus-visible]:shadow-switch-elevation-focus", checked ? "justify-end" : "justify-start", pista),
			children: [/* @__PURE__ */ jsx("input", {
				...resto,
				type: "checkbox",
				role: "switch",
				checked,
				disabled,
				className: cn("absolute inset-0 size-full opacity-0", cursor)
			}), /* @__PURE__ */ jsx("span", {
				"aria-hidden": "true",
				className: cn("pointer-events-none size-switch-icon-size rounded-switch-radius bg-current", bolita)
			})]
		}), /* @__PURE__ */ jsx("span", {
			className: cn("text-switch-font-size-label", disabled ? "text-switch-text-neutral-disabled" : "text-switch-text-neutral"),
			children: label
		})]
	});
}
// src/components/Textarea.tsx
/** Relleno de arriba y abajo, esquinas y tamaño de la letra escrita. */
var TAMANOS = {
	sm: "py-textarea-padding-y-sm rounded-textarea-radius-sm text-textarea-font-size-sm",
	md: "py-textarea-padding-y-md rounded-textarea-radius-md text-textarea-font-size-md",
	lg: "py-textarea-padding-y-lg rounded-textarea-radius-lg text-textarea-font-size-lg"
};
function Textarea({ label, hint, invalid = false, errorMessage, size = "md", rows = 4, id, className, ...resto }) {
	const idAuto = useId();
	const idCampo = id ?? idAuto;
	const idMensaje = `${idCampo}-mensaje`;
	const hayError = invalid || Boolean(errorMessage);
	const mensaje = errorMessage || hint;
	return /* @__PURE__ */ jsxs("div", {
		className: "w-full",
		children: [
			label && /* @__PURE__ */ jsx("label", {
				htmlFor: idCampo,
				className: "mb-textarea-gap-label block text-textarea-font-size-label text-textarea-text-neutral",
				children: label
			}),
			/* @__PURE__ */ jsx("textarea", {
				id: idCampo,
				rows,
				"aria-invalid": hayError || void 0,
				"aria-describedby": mensaje ? idMensaje : void 0,
				className: cn("block w-full resize-y border-textarea-border-width bg-textarea-background-neutral px-textarea-padding-x font-textarea-font-weight text-textarea-text-neutral transition-colors", "placeholder:text-textarea-text-neutral-subtle", "focus-visible:outline-textarea-border-width-focus focus-visible:outline-offset-textarea-border-width-focus focus-visible:outline-textarea-border-focus focus-visible:shadow-textarea-elevation-focus", "disabled:cursor-not-allowed disabled:bg-textarea-background-neutral-disabled disabled:text-textarea-text-neutral-disabled", hayError ? "border-textarea-border-error" : "border-textarea-border-neutral-strong", TAMANOS[size], className),
				...resto
			}),
			mensaje && /* @__PURE__ */ jsx("p", {
				id: idMensaje,
				className: cn("mt-textarea-gap-message text-textarea-font-size-message", errorMessage ? "text-textarea-text-error" : "text-textarea-text-neutral-subtle"),
				children: mensaje
			})
		]
	});
}
// src/components/Toast.tsx
/** Icono de cada variante. El significado lo dice el título; el icono lo refuerza. */
var ICONOS = {
	neutral: IconBell,
	info: IconInfoCircle,
	success: IconCircleCheck,
	warning: IconAlertTriangle,
	error: IconAlertCircle
};
/** Color del icono en cada variante. */
var COLORES = {
	neutral: "text-toast-icon-neutral-subtle",
	info: "text-toast-icon-info",
	success: "text-toast-icon-success",
	warning: "text-toast-icon-warning",
	error: "text-toast-icon-error"
};
/** Tiempo por defecto antes de cerrarse solo, en milisegundos. */
var DURACION = 5e3;
function Toast({ open, variant = "neutral", ...resto }) {
	return /* @__PURE__ */ jsx("div", {
		role: variant === "error" ? "alert" : "status",
		"aria-atomic": "true",
		children: open && /* @__PURE__ */ jsx(CajaDelAviso, {
			variant,
			...resto
		})
	});
}
function CajaDelAviso({ onClose, variant, title, description, action, duration, className, onMouseEnter, onMouseLeave, onFocus, onBlur, ...resto }) {
	const espera = duration !== void 0 ? duration : action || variant === "error" ? null : DURACION;
	const [ratonEncima, setRatonEncima] = useState(false);
	const [focoDentro, setFocoDentro] = useState(false);
	const enPausa = ratonEncima || focoDentro;
	const cerrar = useRef(onClose);
	useEffect(() => {
		cerrar.current = onClose;
	});
	useEffect(() => {
		if (espera === null || enPausa || !cerrar.current) return;
		const reloj = window.setTimeout(() => cerrar.current?.(), espera);
		return () => window.clearTimeout(reloj);
	}, [espera, enPausa]);
	const alPulsarTecla = (evento) => {
		if (evento.key === "Escape" && onClose) {
			evento.stopPropagation();
			onClose();
		}
	};
	const Icono = ICONOS[variant];
	return /* @__PURE__ */ jsxs("div", {
		onKeyDown: alPulsarTecla,
		onMouseEnter: (e) => {
			setRatonEncima(true);
			onMouseEnter?.(e);
		},
		onMouseLeave: (e) => {
			setRatonEncima(false);
			onMouseLeave?.(e);
		},
		onFocus: (e) => {
			setFocoDentro(true);
			onFocus?.(e);
		},
		onBlur: (e) => {
			if (!e.currentTarget.contains(e.relatedTarget)) setFocoDentro(false);
			onBlur?.(e);
		},
		className: cn("flex w-full max-w-toast-content-width items-start gap-toast-gap rounded-toast-radius border-toast-border-width border-toast-border-neutral bg-toast-background-neutral p-toast-padding shadow-toast-elevation", className),
		...resto,
		children: [
			/* @__PURE__ */ jsx(Icono, {
				"aria-hidden": "true",
				className: cn("size-toast-icon-size shrink-0 stroke-toast-icon-stroke", COLORES[variant])
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "min-w-0 flex-1",
				children: [
					/* @__PURE__ */ jsx("p", {
						className: "text-toast-font-size-title text-toast-text-neutral",
						children: title
					}),
					description && /* @__PURE__ */ jsx("p", {
						className: "mt-toast-gap-description text-toast-font-size-description text-toast-text-neutral-subtle",
						children: description
					}),
					action && /* @__PURE__ */ jsx("div", {
						className: "mt-toast-gap-action",
						children: action
					})
				]
			}),
			onClose && /* @__PURE__ */ jsx(Button, {
				variant: "ghost",
				size: "sm",
				iconStart: IconX,
				"aria-label": "Cerrar aviso",
				onClick: onClose
			})
		]
	});
}
export { Badge, Button, Card, Dialog, Input, Switch, Textarea, Toast };
