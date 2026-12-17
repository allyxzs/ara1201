.PHONY: build test demo grafico serve assets check clean
build:
	./bin/ara1201 --version
test:
	node --test tests/*.test.ts
demo:
	./bin/ara1201 demo
grafico:
	./bin/ara1201 grafico assets/grafico.svg
serve:
	./bin/ara1201 serve
assets:
	python3 tools/make_assets.py
check: test
	./bin/ara1201 grafico /tmp/ara1201-grafico-check.svg
	diff assets/grafico.svg /tmp/ara1201-grafico-check.svg
	./bin/ara1201 demo > /dev/null
	./bin/ara1201 diagnose exemplo/funil.json > /dev/null
clean:
	rm -rf node_modules dist __pycache__ tools/__pycache__
