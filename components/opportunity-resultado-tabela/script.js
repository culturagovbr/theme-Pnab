/** Questão de tabela do formulário de resultado, nas duas formas que o PAR publica (`tabela` e `Tabela Dinâmica`). */
app.component('opportunity-resultado-tabela', {
    template: $TEMPLATES['opportunity-resultado-tabela'],
    emits: ['definir'],

    setup() {
        const translateMessage = Utils.getTexts('opportunity-resultado-tabela');
        return { translateMessage };
    },

    props: {
        questao: {
            type: Object,
            required: true,
        },
        linhas: {
            type: Array,
            default: () => [],
        },
    },

    data() {
        return {
            rascunho: {},
            editando: null,
        };
    },

    computed: {
        config() {
            return this.questao.config ?? {};
        },

        isSimples() {
            return Boolean(this.config.tabela);
        },

        isViaModal() {
            return this.isSimples && this.config.tabela.formaDePreenchimento === 'via_modal';
        },

        /** A comissão espelha os avaliadores do edital: só o vínculo é do gestor. */
        isComissao() {
            return String(this.questao.tag ?? '').includes('comissao_avaliadora');
        },

        colunas() {
            return this.isSimples
                ? (this.config.tabela.colunas ?? []).map(this.colunaSimples)
                : (this.config.columns ?? []).map(this.colunaDinamica);
        },

        minLinhas() {
            return Number((this.isSimples ? this.config.tabela.minLinhas : this.config.minRows) ?? 1);
        },

        /** Valor das células que o formulário fixa, por linha. */
        linhasFixas() {
            const linhas = this.isSimples ? this.config.tabela.linhas ?? [] : [];

            return linhas.map((linha) => Object.fromEntries(
                Object.entries(linha.celulas ?? {})
                    .filter(([, celula]) => celula?.fixado)
                    .map(([coluna, celula]) => [coluna, celula.valor ?? null]),
            ));
        },

        maxLinhas() {
            return (this.isSimples ? this.config.tabela.maxLinhas : this.config.maxRows) ?? null;
        },

        podeAdicionar() {
            if (this.isComissao || (this.isSimples && this.config.tabela.permitirNovasLinhas === false)) {
                return false;
            }

            const acoes = this.isSimples ? this.config.tabela.acoesPermitidas : this.config.actions;

            return this.permite(acoes, ['adicionar', 'create']);
        },

        podeEditar() {
            return this.isViaModal && this.permite(this.config.tabela.acoesPermitidas, ['editar']);
        },

        podeRemover() {
            if (this.isComissao) {
                return false;
            }

            const acoes = this.isSimples ? this.config.tabela.acoesPermitidas : this.config.actions;

            return this.permite(acoes, ['excluir', 'delete']);
        },

        isNoLimite() {
            return this.maxLinhas !== null && this.linhasExibidas.length >= this.maxLinhas;
        },

        rotuloAdicionar() {
            return this.config.buttonLabel || this.config.tabela?.textoBotaoAdicionar || this.translateMessage('adicionar_linha');
        },

        /** O mínimo de linhas já aparece em branco para preencher. */
        linhasExibidas() {
            if (this.isComissao || this.isViaModal) {
                return this.linhas;
            }

            if (!this.linhas.length && this.linhasFixas.length) {
                return this.linhasFixas.map((fixadas) => ({ ...fixadas }));
            }

            const emBranco = Math.max(0, this.minLinhas - this.linhas.length);

            return [...this.linhas, ...Array.from({ length: emBranco }, () => ({}))];
        },

        tituloDoModal() {
            return this.editando === null ? this.rotuloAdicionar : this.translateMessage('editar_linha');
        },

        rodape() {
            const celulas = this.isSimples ? this.config.tabela.linhaRodape?.celulas : null;

            if (!celulas) {
                return null;
            }

            return this.colunas.map((coluna) => {
                const celula = celulas[coluna.id];

                if (celula?.tipo === 'texto') {
                    return celula.texto ?? '';
                }

                return celula?.tipo === 'valor' ? this.formatar(coluna, this.soma(coluna)) : '';
            });
        },
    },

    methods: {
        colunaSimples(coluna) {
            return {
                id: coluna.id,
                nome: coluna.nome,
                tipo: coluna.tipo,
                obrigatoria: Boolean(coluna.obrigatoria),
                somenteLeitura: Boolean(coluna.somenteLeitura),
                opcoes: coluna.opcoes ?? [],
                limite: coluna.maxCaracteres ?? null,
                minimo: coluna.valorMinimo ?? null,
                maximo: coluna.valorMaximo ?? null,
                mascara: coluna.mascara ?? null,
                placeholder: coluna.placeholder ?? '',
                formula: coluna.tipo === 'formula' ? this.formulaSimples(coluna.formula) : null,
            };
        },

        formulaSimples(formula) {
            return {
                operandos: (formula?.operandos ?? []).map((operando) => operando.coluna),
                monetaria: Boolean(formula?.formatarMonetario),
            };
        },

        /** Na dinâmica, `max` conta caracteres na coluna de texto e valor nas numéricas. */
        colunaDinamica(coluna) {
            return {
                id: coluna.key,
                nome: coluna.label,
                tipo: coluna.type,
                obrigatoria: Boolean(coluna.required),
                somenteLeitura: Boolean(coluna.readOnly),
                opcoes: coluna.dropdownOptions?.values ?? [],
                limite: coluna.max ?? null,
                minimo: coluna.min ?? null,
                maximo: coluna.max ?? null,
                mascara: coluna.mask ?? null,
                placeholder: coluna.placeholder ?? '',
                formula: typeof coluna.formula === 'string' ? this.formulaEmTexto(coluna.formula, coluna.type) : null,
            };
        },

        formulaEmTexto(formula, tipo) {
            const operandos = formula.match(/^\s*(\w+)\s*\*\s*(\w+)\s*$/);

            return { operandos: operandos ? [operandos[1], operandos[2]] : [], monetaria: tipo === 'currency' };
        },

        /** Produto das duas colunas da linha; sem os dois números, a célula fica vazia. */
        calculado(coluna, linha) {
            const fatores = coluna.formula.operandos.map((id) => linha[id]);

            if (fatores.length !== 2 || fatores.some((fator) => fator === null || fator === undefined || fator === '' || isNaN(Number(fator)))) {
                return null;
            }

            return Math.round(Number(fatores[0]) * Number(fatores[1]) * 100) / 100;
        },

        valorDaCelula(coluna, linha) {
            return coluna.formula ? this.calculado(coluna, linha) : linha[coluna.id];
        },

        soma(coluna) {
            const total = this.linhasExibidas.reduce((acumulado, linha) => acumulado + (Number(this.valorDaCelula(coluna, linha)) || 0), 0);

            return Math.round(total * 100) / 100;
        },

        formatar(coluna, valor) {
            if (valor === null || valor === undefined || valor === '') {
                return '—';
            }

            if (coluna.tipo === 'currency' || coluna.formula?.monetaria) {
                return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
            }

            if (Array.isArray(valor)) {
                return valor.length ? valor.join(', ') : '—';
            }

            if (coluna.tipo === 'date') {
                return valor.split('-').reverse().join('/');
            }

            return coluna.tipo === 'number' || coluna.formula ? Number(valor).toLocaleString('pt-BR') : String(valor);
        },

        /** Sem a lista de ações, a tabela é livre. */
        permite(acoes, nomes) {
            return !acoes || nomes.some((nome) => acoes.includes(nome));
        },

        isFixa(coluna) {
            return coluna.somenteLeitura || (this.isComissao && coluna.id !== 'vinculo');
        },

        /** Na tabela preenchida pelo modal, a linha só mostra os valores. */
        isEditavelNaLinha(coluna, indice) {
            return !this.isViaModal && !coluna.formula && !this.isFixa(coluna) && !(coluna.id in (this.linhasFixas[indice] ?? {}));
        },

        exibicao(coluna, linha) {
            return this.formatar(coluna, this.valorDaCelula(coluna, linha));
        },

        definir(indice, coluna, valor) {
            if ((this.linhasExibidas[indice][coluna.id] ?? null) === valor) {
                return;
            }

            const linhas = this.linhasExibidas.map((linha) => ({ ...linha }));
            linhas[indice][coluna.id] = valor;
            this.$emit('definir', linhas);
        },

        adicionar() {
            if (this.isViaModal) {
                this.abrirModal(null);
                return;
            }

            this.$emit('definir', [...this.linhasExibidas, {}]);
        },

        abrirModal(indice) {
            this.editando = indice;
            this.rascunho = indice === null ? {} : { ...this.linhas[indice] };
            this.$refs.modal.open();
        },

        definirNoRascunho(coluna, valor) {
            this.rascunho = { ...this.rascunho, [coluna.id]: valor };
        },

        confirmarRascunho(modal) {
            const linhas = [...this.linhas];
            linhas.splice(this.editando ?? linhas.length, this.editando === null ? 0 : 1, { ...this.rascunho });
            this.$emit('definir', linhas);
            modal.close();
        },

        remover(indice) {
            this.$emit('definir', this.linhasExibidas.filter((_, i) => i !== indice));
        },
    },
});
